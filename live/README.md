# Live status — edit during a session

`status.json` drives the live parts of the website. Edit it right here on GitHub
(pencil icon → edit → **Commit changes**). Visitors' pages pick up the change within
about 20 seconds — no rebuild or redeploy needed.

```json
{
  "event": "blacktide",
  "status": null,
  "youtube": "https://www.youtube.com/live/VIDEO_ID",
  "protocol": "Green",
  "updates": [
    { "time": "2026-12-20T19:30:00Z", "text": "Server open. Class-D intake has begun." },
    { "time": "2026-12-20T19:52:00Z", "text": "Code Yellow declared in Light Containment.", "type": "alert" }
  ]
}
```

| Field | What it does |
| --- | --- |
| `event` | Slug of the event in `content/events.ts` this file refers to. |
| `status` | `null` = follow the schedule automatically. `"live"` forces the live view (e.g. starting early), `"completed"` ends it, `"cancelled"` cancels it. |
| `youtube` | The YouTube livestream link (any YouTube URL or the 11-character video ID). Shown at the top of the site while live, and as the replay afterwards. Leave `""` if there is none. |
| `protocol` | Current facility code: `Green`, `Yellow`, `Orange`, `Purple`, `Black` or `White`. Highlighted in the protocols section and on the live log. |
| `updates` | The live log, any order (newest is shown first). `time` is UTC ISO; `type` is optional: `"info"` (default), `"alert"` (red) or `"protocol"`. |

Keep the file valid JSON (double quotes, commas between entries, no trailing comma).
If the file is broken or GitHub can't be reached, the site falls back to the copy published with the last build.
