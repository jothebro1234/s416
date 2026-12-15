/**
 * Password sign-in for the staff console. The owner's repo-scoped GitHub token is encrypted
 * in the browser with the staff password (PBKDF2 + AES-GCM) and stored as live/access.json.
 * Only the encrypted form is ever published; the password itself is never stored anywhere.
 */
export interface Vault {
  v: 1;
  iterations: number;
  salt: string;
  iv: string;
  data: string;
}

const enc = new TextEncoder();
const toB64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b)));
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function key(password: string, salt: Uint8Array, iterations: number) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

export async function lock(token: string, password: string): Promise<Vault> {
  const iterations = 600_000;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(password, salt, iterations), enc.encode(token));
  return { v: 1, iterations, salt: toB64(salt), iv: toB64(iv), data: toB64(data) };
}

/** Returns the token, or null if the password is wrong. */
export async function unlock(vault: Vault, password: string): Promise<string | null> {
  try {
    const k = await key(password, fromB64(vault.salt), vault.iterations);
    const out = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(vault.iv) as BufferSource }, k, fromB64(vault.data) as BufferSource);
    return new TextDecoder().decode(out);
  } catch {
    return null;
  }
}
