"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { liveFeed, site } from "@/content/site";
import { utcParts } from "@/lib/time";
import { cn } from "@/lib/cn";
import { GitHubError, fetchVault, prepareImage, updateJson, uploadFile, verify, writeVault, type Session } from "@/lib/github";
import { lock, unlock, type Vault } from "@/lib/vault";
import { normalize, useLive, youtubeId, type LiveStatus, type LiveUpdate, type ProtocolCode } from "@/components/live/live-provider";
import type { EventStatus } from "@/content/events";
import { departments } from "@/content/departments";
import { NumberStepper } from "./number-stepper";

const TOKEN_KEY = "s416-staff-token";
/** "owner" when signed in with a GitHub token; "staff" when signed in with the staff password. */
const ROLE_KEY = "s416-staff-role";
const tokenHelp = "https://github.com/settings/personal-access-tokens/new";

type Save = (label: string, change: (s: LiveStatus) => LiveStatus) => Promise<boolean>;

/**
 * Staff console. Staff sign in with a GitHub token that can edit this repository; every change
 * is committed to live/status.json and reaches visitors within ~20 seconds. GitHub enforces
 * who may edit, so nothing secret lives in the site itself.
 */
export function StaffConsole() {
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(false);
  const [owner, setOwner] = useState(false);

  // Restore a remembered sign-in.
  useEffect(() => {
    const store = sessionStorage.getItem(TOKEN_KEY) ? sessionStorage : localStorage;
    const saved = store.getItem(TOKEN_KEY);
    if (!saved) return;
    const savedOwner = store.getItem(ROLE_KEY) === "owner";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off restore from storage on mount
    setChecking(true);
    verify(saved)
      .then((s) => {
        setToken(saved);
        setSession(s);
        setOwner(savedOwner);
        if (location.hash === "#staff") setOpen(true);
      })
      .catch(() => {
        for (const st of [sessionStorage, localStorage]) {
          st.removeItem(TOKEN_KEY);
          st.removeItem(ROLE_KEY);
        }
      })
      .finally(() => setChecking(false));
  }, []);

  const signOut = () => {
    for (const st of [sessionStorage, localStorage]) {
      st.removeItem(TOKEN_KEY);
      st.removeItem(ROLE_KEY);
    }
    setOwner(false);
    setToken(null);
    setSession(null);
  };

  return (
    <section id="staff" aria-labelledby="staff-title" className="border-t border-white/10 bg-charcoal">
      <div className="shell py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="staff-title" className="meta-l flex items-center gap-3 text-bone/70">
            <span aria-hidden="true" className={cn("h-2 w-2", session ? "bg-red-hot" : "border border-bone/40")} />
            Staff console
            {session && <span className="text-bone">· {owner ? `owner (@${session.login})` : "staff"}</span>}
          </h2>
          <div className="flex items-center gap-3">
            {session && (
              <button type="button" onClick={signOut} className="meta-l min-h-10 px-3 text-bone/60 hover:text-bone">
                Sign out
              </button>
            )}
            <button
              type="button"
              aria-expanded={open}
              aria-controls="staff-panel"
              onClick={() => setOpen((o) => !o)}
              className="btn btn--ghost min-h-10 px-4 text-[0.6875rem]"
            >
              <span>{open ? "Close" : session ? "Open console" : checking ? "Checking…" : "Staff sign in"}</span>
            </button>
          </div>
        </div>

        <div id="staff-panel" hidden={!open} className="pb-10 pt-8">
          {token && session ? (
            <Console token={token} owner={owner} onAuthError={signOut} />
          ) : (
            <SignIn
              onSignedIn={(t, s, remember, isOwner) => {
                const st = remember ? localStorage : sessionStorage;
                st.setItem(TOKEN_KEY, t);
                st.setItem(ROLE_KEY, isOwner ? "owner" : "staff");
                setToken(t);
                setSession(s);
                setOwner(isOwner);
              }}
            />
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ sign in */

function SignIn({ onSignedIn }: { onSignedIn: (token: string, s: Session, remember: boolean, owner: boolean) => void }) {
  const [vault, setVault] = useState<Vault | null | undefined>(undefined);
  const [mode, setMode] = useState<"password" | "token">("password");
  const [value, setValue] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchVault().then(setVault);
  }, []);
  const usePassword = mode === "password" && vault !== null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      let t = value.trim();
      if (usePassword) {
        const v = vault ?? (await fetchVault());
        const unlocked = v ? await unlock(v, value) : null;
        if (!unlocked) throw new Error("Wrong password.");
        t = unlocked;
      }
      onSignedIn(t, await verify(t), remember, !usePassword);
    } catch (err) {
      setError(
        err instanceof GitHubError && err.status === 401
          ? usePassword
            ? "Password accepted, but the saved access has expired. The owner needs to set the password again with a new token."
            : "That token isn't valid (or has expired)."
          : err instanceof Error
            ? err.message
            : "Sign-in failed.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <form onSubmit={submit} className="lg:col-span-5">
        <label htmlFor="staff-token" className="meta text-bone/70">{usePassword ? "Staff password" : "GitHub access token"}</label>
        <input
          id="staff-token"
          type="password"
          autoComplete={usePassword ? "current-password" : "off"}
          spellCheck={false}
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={usePassword ? "Password" : "github_pat_…"}
          className="field mt-2"
        />
        <label className="mt-4 flex items-center gap-3 text-sm text-bone/70">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-[var(--color-red)]" />
          Keep me signed in on this device
        </label>
        {error && <p role="alert" className="mt-4 text-sm text-red-hot">{error}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <button type="submit" disabled={busy || !value.trim()} className="btn disabled:opacity-50">
            <span>{busy ? "Checking…" : "Sign in"}</span>
          </button>
          {vault && (
            <button type="button" className="meta text-bone/50 hover:text-bone" onClick={() => { setMode(mode === "password" ? "token" : "password"); setValue(""); setError(null); }}>
              {mode === "password" ? "Owner: use a GitHub token" : "Use the staff password"}
            </button>
          )}
        </div>
      </form>
      {!usePassword && (
        <div className="text-sm leading-relaxed text-bone/65 lg:col-span-6 lg:col-start-7">
          <p className="text-bone/85">
            {vault === null ? "No staff password has been set up yet. The owner signs in once with a GitHub token, then sets the password in the console." : "Owner sign-in."}
          </p>
          <ol className="mt-4 list-decimal space-y-2 pl-5">
            <li>
              Create a token at{" "}
              <a href={tokenHelp} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-bone">
                GitHub → Settings → Fine-grained tokens
              </a>
              .
            </li>
            <li>Repository access: <span className="text-bone">Only select repositories → {liveFeed.repo.split("/")[1]}</span>.</li>
            <li>Permissions → Repository → <span className="text-bone">Contents: Read and write</span>.</li>
            <li>Generate, copy it, and paste it here.</li>
          </ol>
        </div>
      )}
    </div>
  );
}

function PasswordControl({ token }: { token: string }) {
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [state, setState] = useState<{ kind: "busy" | "ok" | "error"; text: string } | null>(null);
  const [hasVault, setHasVault] = useState<boolean | null>(null);
  useEffect(() => {
    fetchVault().then((v) => setHasVault(!!v));
  }, []);
  const valid = pw.length >= 8 && pw === again;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!valid) return;
        setState({ kind: "busy", text: "Saving…" });
        try {
          await writeVault(token, await lock(token, pw));
          setPw("");
          setAgain("");
          setHasVault(true);
          setState({ kind: "ok", text: "Password set. Staff can now sign in with it." });
        } catch (err) {
          setState({ kind: "error", text: `Couldn't save (${err instanceof Error ? err.message : "error"}).` });
        }
      }}
      className="grid gap-3 sm:grid-cols-2"
    >
      <p className="text-sm text-bone/70 sm:col-span-2">
        {hasVault ? "A staff password is set. Setting a new one replaces it (the old one stops working)." : "No staff password yet."} It unlocks the token you are signed in with, so use one limited to this repository.
      </p>
      <Field label="New password">
        <input className="field" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
      </Field>
      <Field label="Repeat password">
        <input className="field" type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} />
      </Field>
      {pw && pw.length < 8 && <p className="text-sm text-red-hot sm:col-span-2">At least 8 characters.</p>}
      {again && pw !== again && <p className="text-sm text-red-hot sm:col-span-2">Passwords don&rsquo;t match.</p>}
      <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
        <button type="submit" className="btn px-5" disabled={!valid}>
          <span>Set password</span>
        </button>
        {hasVault && (
          <button
            type="button"
            className="meta text-bone/50 hover:text-red-hot"
            onClick={async () => {
              if (!window.confirm("Turn off password sign-in?")) return;
              try {
                await writeVault(token, null);
                setHasVault(false);
                setState({ kind: "ok", text: "Password sign-in turned off." });
              } catch (err) {
                setState({ kind: "error", text: `Couldn't remove (${err instanceof Error ? err.message : "error"}).` });
              }
            }}
          >
            Turn off password sign-in
          </button>
        )}
        {state && <span role="status" className={cn("text-sm", state.kind === "error" ? "text-red-hot" : state.kind === "ok" ? "text-[#7fd1a0]" : "text-bone/60")}>{state.text}</span>}
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ console */

function Console({ token, owner, onAuthError }: { token: string; owner: boolean; onAuthError: () => void }) {
  const { live, setLive, status, event, now } = useLive();
  const [toast, setToast] = useState<{ kind: "busy" | "ok" | "error"; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const save: Save = async (label, change) => {
    clearTimeout(timer.current);
    setToast({ kind: "busy", text: `Saving: ${label}…` });
    try {
      const next = await updateJson(token, liveFeed.path, (raw) => change(normalize(raw)), `Live: ${label}`);
      setLive(normalize(next));
      setToast({ kind: "ok", text: `${label} — live for everyone within ~20 s.` });
      timer.current = setTimeout(() => setToast(null), 5000);
      return true;
    } catch (err) {
      if (err instanceof GitHubError && err.status === 401) onAuthError();
      setToast({ kind: "error", text: `Couldn't save (${err instanceof Error ? err.message : "unknown error"}).` });
      return false;
    }
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <p className="text-sm text-bone/70">
          Showing now:{" "}
          <span className="text-bone">
            {event ? `${event.title} — ${status === "scheduled" ? "countdown" : status === "live" ? "LIVE" : status === "completed" ? "concluded" : "cancelled"}` : "no session"}
          </span>
        </p>
        <p
          role="status"
          aria-live="polite"
          className={cn("meta min-h-5", toast?.kind === "error" ? "text-red-hot" : toast?.kind === "ok" ? "text-[#7fd1a0]" : "text-bone/60")}
        >
          {toast?.text}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Session status" note="Automatic follows the scheduled time and length.">
          <StatusControl current={live.status} save={save} />
        </Card>
        <Card title="Facility code" note="Shown in the status bar across the top of the broadcast screen.">
          <ProtocolControl current={live.protocol} save={save} logIt={status === "live"} now={now} />
        </Card>
        <Card title="Players per department" note="Saves by itself a moment after you stop changing it. Below 0 shows “—”." className="lg:col-span-2">
          <RosterControl current={live.roster} save={save} />
        </Card>
        <Card title="Livestream" note="Paste the YouTube link. Shown at the top while live and as the replay afterwards.">
          <StreamControl current={live.youtube} save={save} />
        </Card>
        <Card title="Live updates log" note="Newest first. Posts appear for everyone within ~20 seconds.">
          <LogControl updates={live.updates} save={save} />
        </Card>
        <Card title="Next session" note="Replaces the scheduled session for the countdown.">
          <SessionControl current={live.session} fallback={event} save={save} />
        </Card>
        <Card title="Links" note="Used by every Discord / Roblox button on the site.">
          <LinksControl current={live.links} save={save} />
        </Card>
        <Card title="Stream placeholder image" note="Shown in the stream slot until a YouTube link is set." className="lg:col-span-2">
          <ImageControl token={token} current={live.image} save={save} />
        </Card>
        {owner && (
          <Card title="Staff password" note="Owner only. Staff signed in with the password don’t see this." className="lg:col-span-2">
            <PasswordControl token={token} />
          </Card>
        )}
      </div>
    </div>
  );
}

function Card({ title, note, children, className }: { title: string; note: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("border border-white/10 bg-obsidian/60 p-5 md:p-6", className)}>
      <h3 className="title text-lg text-bone">{title}</h3>
      <p className="mt-1 text-sm text-bone/55">{note}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

const statusOptions: { value: EventStatus | null; label: string }[] = [
  { value: null, label: "Automatic" },
  { value: "live", label: "Live now" },
  { value: "completed", label: "Concluded" },
  { value: "cancelled", label: "Cancelled" },
];

function StatusControl({ current, save }: { current: EventStatus | null; save: Save }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {statusOptions.map((o) => (
        <button
          key={o.label}
          type="button"
          aria-pressed={current === o.value}
          onClick={() => current !== o.value && save(`status → ${o.label}`, (s) => ({ ...s, status: o.value }))}
          className={cn("seg", current === o.value && "is-on", o.value === "live" && "seg--live")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ProtocolControl({ current, save, logIt, now }: { current: ProtocolCode; save: Save; logIt: boolean; now: number | null }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {site.protocols.map((p) => (
        <button
          key={p.code}
          type="button"
          aria-pressed={current === p.code}
          onClick={() =>
            current !== p.code &&
            save(`Code ${p.code}`, (s) => ({
              ...s,
              protocol: p.code,
              // During a session, a code change is also posted to the log.
              updates: logIt ? [{ time: new Date(now ?? Date.now()).toISOString(), text: `Code ${p.code} — ${p.name}. ${p.summary}`, type: "protocol" as const }, ...s.updates] : s.updates,
            }))
          }
          className={cn("seg justify-start gap-2.5", current === p.code && "is-on")}
        >
          <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0" style={{ background: p.color, boxShadow: current === p.code ? `0 0 10px ${p.color}` : undefined }} />
          <span className="truncate">{p.code}</span>
        </button>
      ))}
    </div>
  );
}

function StreamControl({ current, save }: { current: string; save: Save }) {
  const [value, setValue] = useState(current);
  const [last, setLast] = useState(current);
  if (current !== last) {
    setLast(current);
    setValue(current);
  }
  const id = youtubeId(value);
  const invalid = value.trim() !== "" && !id;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!invalid) save(value.trim() ? "livestream link" : "livestream removed", (s) => ({ ...s, youtube: id ? `https://www.youtube.com/watch?v=${id}` : "" }));
      }}
    >
      <label htmlFor="yt" className="sr-only">YouTube link</label>
      <div className="flex gap-2">
        <input id="yt" className="field" value={value} onChange={(e) => setValue(e.target.value)} placeholder="https://www.youtube.com/live/…" inputMode="url" />
        <button type="submit" className="btn shrink-0 px-5" disabled={invalid || value === current}>
          <span>Save</span>
        </button>
      </div>
      {invalid && <p className="mt-2 text-sm text-red-hot">That doesn&rsquo;t look like a YouTube link.</p>}
      {id ? (
        <div className="mt-4 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnail preview */}
          <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" width={160} height={90} className="h-[72px] w-[128px] object-cover" />
          <div className="text-sm text-bone/60">
            Video <span className="tabular text-bone">{id}</span>
            {current && (
              <button type="button" className="mt-2 block text-red-hot hover:underline" onClick={() => save("livestream removed", (s) => ({ ...s, youtube: "" }))}>
                Remove stream
              </button>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-bone/50">No stream set — visitors see the placeholder.</p>
      )}
    </form>
  );
}

const clock = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" });

function LogControl({ updates, save }: { updates: LiveUpdate[]; save: Save }) {
  const [text, setText] = useState("");
  const [type, setType] = useState<LiveUpdate["type"]>("info");
  return (
    <div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const t = text.trim();
          if (!t) return;
          const ok = await save("log update", (s) => ({ ...s, updates: [{ time: new Date().toISOString(), text: t, type }, ...s.updates] }));
          if (ok) setText("");
        }}
      >
        <label htmlFor="log-text" className="sr-only">Update</label>
        <textarea id="log-text" className="field min-h-[5.5rem] resize-y" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Code Yellow declared in Light Containment." maxLength={400} />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Type" className="flex gap-2">
            {(["info", "alert", "protocol"] as const).map((t) => (
              <button key={t} type="button" role="radio" aria-checked={type === t} onClick={() => setType(t)} className={cn("seg min-h-9 px-3", type === t && "is-on", t === "alert" && "seg--live")}>
                {t === "info" ? "Update" : t === "alert" ? "Alert" : "Protocol"}
              </button>
            ))}
          </div>
          <button type="submit" className="btn px-5" disabled={!text.trim()}>
            <span>Post</span>
          </button>
        </div>
      </form>
      <ul className="mt-5 max-h-64 overflow-y-auto border-t border-white/10">
        {updates.length === 0 && <li className="py-4 text-sm text-bone/50">No updates yet.</li>}
        {updates.map((u) => (
          <li key={u.time + u.text} className="flex items-start gap-3 border-b border-white/[0.07] py-3 text-sm">
            <span className={cn("meta tabular shrink-0 pt-0.5", u.type === "alert" ? "text-red-hot" : "text-bone/50")} suppressHydrationWarning>
              {clock.format(new Date(u.time))}
            </span>
            <span className="flex-1 text-bone/85">{u.text}</span>
            <button
              type="button"
              aria-label={`Delete update: ${u.text}`}
              onClick={() => save("log update deleted", (s) => ({ ...s, updates: s.updates.filter((x) => !(x.time === u.time && x.text === u.text)) }))}
              className="shrink-0 px-1 text-bone/40 hover:text-red-hot"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
      {updates.length > 0 && (
        <button
          type="button"
          className="meta mt-3 text-bone/50 hover:text-red-hot"
          onClick={() => window.confirm("Clear the entire live log?") && save("log cleared", (s) => ({ ...s, updates: [] }))}
        >
          Clear log
        </button>
      )}
    </div>
  );
}

/** <input type="datetime-local"> works in the staff member's own timezone. */
const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

function SessionControl({ current, fallback, save }: { current: LiveStatus["session"]; fallback: { title: string; kind: string; start: string; durationMinutes: number } | null; save: Save }) {
  const [form, setForm] = useState(() => {
    const base = current ?? fallback ?? { title: "", kind: "Scheduled Server Start-Up", start: new Date(Date.now() + 7 * 86_400_000).toISOString(), durationMinutes: 120 };
    return { title: base.title, kind: base.kind, start: toLocalInput(base.start), duration: String(base.durationMinutes) };
  });
  const startDate = new Date(form.start);
  const valid = form.title.trim() && !Number.isNaN(startDate.getTime()) && Number(form.duration) > 0;
  const u = valid ? utcParts(startDate) : null;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        save("next session", (s) => ({
          ...s,
          status: null,
          session: { title: form.title.trim(), kind: form.kind.trim() || "Scheduled Server Start-Up", start: startDate.toISOString(), durationMinutes: Math.round(Number(form.duration)) },
        }));
      }}
      className="grid gap-3 sm:grid-cols-2"
    >
      <Field label="Title" className="sm:col-span-2">
        <input className="field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="BLACKTIDE" required />
      </Field>
      <Field label="Type">
        <input className="field" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} />
      </Field>
      <Field label="Length (minutes)">
        <NumberStepper label="Length in minutes" min={15} max={1440} step={15} value={Number(form.duration) || 120} onChange={(v) => setForm({ ...form, duration: String(v ?? 120) })} />
      </Field>
      <Field label="Starts (your local time)" className="sm:col-span-2">
        <input className="field" type="datetime-local" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} required />
        {u && <span className="mt-1 block text-xs text-bone/50">= {u.weekday} {u.day} {u.month} {u.year}, {u.time} UTC</span>}
      </Field>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className="btn px-5" disabled={!valid}>
          <span>Save session</span>
        </button>
        {current && (
          <button type="button" className="meta text-bone/50 hover:text-bone" onClick={() => save("session reset to schedule", (s) => ({ ...s, session: null }))}>
            Reset to the built-in schedule
          </button>
        )}
      </div>
    </form>
  );
}

function LinksControl({ current, save }: { current: LiveStatus["links"]; save: Save }) {
  const [form, setForm] = useState(current);
  const ok = (v: string) => v === "" || /^https:\/\/\S+$/.test(v.trim());
  const valid = ok(form.discord) && ok(form.robloxGroup);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) save("links", (s) => ({ ...s, links: { discord: form.discord.trim(), robloxGroup: form.robloxGroup.trim() } }));
      }}
      className="grid gap-3"
    >
      <Field label="Discord invite">
        <input className="field" value={form.discord} onChange={(e) => setForm({ ...form, discord: e.target.value })} placeholder="https://discord.gg/…" inputMode="url" />
      </Field>
      <Field label="Roblox group">
        <input className="field" value={form.robloxGroup} onChange={(e) => setForm({ ...form, robloxGroup: e.target.value })} placeholder="https://www.roblox.com/communities/…" inputMode="url" />
      </Field>
      {!valid && <p className="text-sm text-red-hot">Links must start with https://</p>}
      <div>
        <button type="submit" className="btn px-5" disabled={!valid}>
          <span>Save links</span>
        </button>
      </div>
    </form>
  );
}

function ImageControl({ token, current, save }: { token: string; current: string; save: Save }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="relative aspect-video w-full max-w-sm overflow-hidden border border-white/10 bg-obsidian">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element -- uploaded image preview
          <img src={current} alt="Current stream placeholder" className="h-full w-full object-cover" />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-sm text-bone/45">Using the event poster</span>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          id="placeholder-upload"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            setError(null);
            if (file.size > 20 * 1024 * 1024) return setError("That image is over 20 MB.");
            setBusy(true);
            try {
              const blob = await prepareImage(file);
              const name = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "image";
              const url = await uploadFile(token, `live/media/${Date.now()}-${name}.webp`, blob, `Live: upload ${name}`);
              await save("placeholder image", (s) => ({ ...s, image: url }));
            } catch (err) {
              setError(err instanceof Error ? err.message : "Upload failed.");
            } finally {
              setBusy(false);
            }
          }}
        />
        <label htmlFor="placeholder-upload" className={cn("btn cursor-pointer px-5", busy && "pointer-events-none opacity-50")}>
          <span>{busy ? "Uploading…" : "Upload image"}</span>
        </label>
        {current && (
          <button type="button" className="meta text-left text-bone/50 hover:text-red-hot" onClick={() => save("placeholder image removed", (s) => ({ ...s, image: "" }))}>
            Remove image
          </button>
        )}
        <p className="max-w-xs text-xs text-bone/50">PNG, JPG or WebP. It&rsquo;s resized to 1920 px and stored in the repository. Can take up to a few minutes to appear for visitors.</p>
        {error && <p role="alert" className="text-sm text-red-hot">{error}</p>}
      </div>
    </div>
  );
}

function RosterControl({ current, save }: { current: Record<string, number>; save: Save }) {
  // Local edits win until they are saved; otherwise follow what the site currently shows.
  const [edits, setEdits] = useState<Record<string, number | null>>({});
  const [state, setState] = useState<"idle" | "waiting" | "saving">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const editsRef = useRef(edits);
  const busy = useRef(false);

  const flush = async () => {
    if (busy.current) return; // the running save picks up anything newer when it finishes
    const batch = editsRef.current;
    if (!Object.keys(batch).length) return setState("idle");
    busy.current = true;
    setState("saving");
    const ok = await save("player counts", (s) => {
      const roster = { ...s.roster };
      for (const [k, v] of Object.entries(batch)) {
        if (v === null) delete roster[k];
        else roster[k] = v;
      }
      return { ...s, roster };
    });
    busy.current = false;
    // Drop the edits that were just saved, keep any made while saving.
    const rest = Object.fromEntries(Object.entries(editsRef.current).filter(([k, v]) => !ok || batch[k] !== v));
    setEdits(rest);
    editsRef.current = rest;
    if (ok && Object.keys(rest).length) void flush();
    else setState("idle");
  };

  const change = (slug: string, v: number | null) => {
    const next = { ...editsRef.current, [slug]: v };
    editsRef.current = next;
    setEdits(next);
    setState("waiting");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 900);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const value = (slug: string) => (slug in edits ? edits[slug] : current[slug] ?? null);
  const total = departments.reduce((a, d) => a + (value(d.slug) ?? 0), 0);

  return (
    <div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4">
        {departments.map((d) => (
          <div key={d.slug}>
            <p className="meta truncate text-bone/60" title={d.name}>
              <span style={{ color: d.accentText }}>{d.code}</span> <span className="normal-case tracking-normal max-sm:hidden">{d.name.replace(/ Department$/, "")}</span>
            </p>
            <NumberStepper className="mt-1.5" label={`Players in ${d.name}`} value={value(d.slug)} onChange={(v) => change(d.slug, v)} allowEmpty max={999} />
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="meta text-bone/55">
          Total <span className="tabular text-bone">{total}</span>
          <span className={cn("ml-3", state === "idle" ? "text-[#7fd1a0]" : "text-bone/60")} aria-live="polite">
            {state === "saving" ? "· Saving…" : state === "waiting" ? "· Changes pending…" : "· Saved"}
          </span>
        </p>
        <button
          type="button"
          className="meta text-bone/50 hover:text-bone"
          onClick={() => {
            const all = Object.fromEntries(departments.map((d) => [d.slug, null]));
            editsRef.current = all;
            setEdits(all);
            clearTimeout(timer.current);
            void flush();
          }}
        >
          Clear all
        </button>
      </div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="meta text-bone/60">{label}</span>
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}
