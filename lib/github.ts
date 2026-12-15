/**
 * Minimal GitHub contents API client used by the staff console.
 * Staff sign in with a fine-grained personal access token limited to this repository
 * (Contents: read & write). The token never leaves the browser except to api.github.com.
 */
import { liveFeed } from "@/content/site";

const API = "https://api.github.com";
const repoUrl = `${API}/repos/${liveFeed.repo}`;

export class GitHubError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function gh<T>(token: string, path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path.startsWith("http") ? path : `${API}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      msg = ((await res.json()) as { message?: string }).message ?? msg;
    } catch {}
    throw new GitHubError(msg, res.status);
  }
  return (await res.json()) as T;
}

export interface Session {
  login: string;
  avatar: string;
}

/** Confirms the token works and can write to the repository. */
export async function verify(token: string): Promise<Session> {
  const repo = await gh<{ permissions?: { push?: boolean } }>(token, `/repos/${liveFeed.repo}`);
  if (!repo.permissions?.push) throw new GitHubError("This token can't edit the Site-416 repository.", 403);
  const user = await gh<{ login: string; avatar_url: string }>(token, "/user").catch(() => ({ login: "staff", avatar_url: "" }));
  return { login: user.login, avatar: user.avatar_url };
}

const b64encode = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const b64decode = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

async function readJson(token: string, path: string): Promise<{ data: unknown; sha: string }> {
  const file = await gh<{ content: string; sha: string }>(token, `${repoUrl}/contents/${path}?ref=${liveFeed.branch}`);
  return { data: JSON.parse(b64decode(file.content)), sha: file.sha };
}

/**
 * Read-modify-write of a JSON file. Always starts from the latest committed version,
 * so two staff members editing at once don't overwrite each other's changes.
 */
export async function updateJson<T>(token: string, path: string, change: (current: unknown) => T, message: string): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const { data, sha } = await readJson(token, path);
    const next = change(data);
    try {
      await gh(token, `${repoUrl}/contents/${path}`, {
        method: "PUT",
        body: JSON.stringify({ message, content: b64encode(JSON.stringify(next, null, 2) + "\n"), sha, branch: liveFeed.branch }),
      });
      return next;
    } catch (e) {
      // Someone else committed in between: retry against the new version.
      if (attempt < 2 && e instanceof GitHubError && (e.status === 409 || e.status === 422)) continue;
      throw e;
    }
  }
}

/** Commits a binary file and returns its public URL. */
export async function uploadFile(token: string, path: string, blob: Blob, message: string): Promise<string> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = "";
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  await gh(token, `${repoUrl}/contents/${path}`, {
    method: "PUT",
    body: JSON.stringify({ message, content: btoa(bin), branch: liveFeed.branch }),
  });
  return `https://raw.githubusercontent.com/${liveFeed.repo}/${liveFeed.branch}/${path}`;
}

/** Downscale an image in the browser before upload (keeps the repo and page light). */
export async function prepareImage(file: File, maxWidth = 1920): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image"))), "image/webp", 0.86));
}

const accessPath = "live/access.json";

/** The published (encrypted) password vault, if one has been set up. Public read, no token needed. */
export async function fetchVault(): Promise<import("./vault").Vault | null> {
  try {
    const res = await fetch(`${repoUrl}/contents/${accessPath}?ref=${liveFeed.branch}`, { headers: { Accept: "application/vnd.github.raw+json" }, cache: "no-cache" });
    if (!res.ok) return null;
    const v = await res.json();
    return v && v.v === 1 && v.data ? v : null;
  } catch {
    return null;
  }
}

/** Create, replace or (with null) delete the vault file. */
export async function writeVault(token: string, vault: import("./vault").Vault | null): Promise<void> {
  let sha: string | undefined;
  try {
    sha = (await gh<{ sha: string }>(token, `${repoUrl}/contents/${accessPath}?ref=${liveFeed.branch}`)).sha;
  } catch (e) {
    if (!(e instanceof GitHubError && e.status === 404)) throw e;
  }
  if (!vault) {
    if (sha) await gh(token, `${repoUrl}/contents/${accessPath}`, { method: "DELETE", body: JSON.stringify({ message: "Staff password removed", sha, branch: liveFeed.branch }) });
    return;
  }
  await gh(token, `${repoUrl}/contents/${accessPath}`, {
    method: "PUT",
    body: JSON.stringify({ message: "Staff password set", content: b64encode(JSON.stringify(vault, null, 2) + "\n"), sha, branch: liveFeed.branch }),
  });
}
