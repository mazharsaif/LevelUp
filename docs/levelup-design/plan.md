# LevelUp System Design track: plan

Status: outline for review. No chapter is written yet.

## Goal
One branch of the Software Engineering skill tree that explains LevelUp as a full system.
It covers every component, how they connect, what we store and why, and what breaks when it grows.
It serves three needs at once:

1. **Primer.** The reader learns the networking and web basics that LevelUp stands on.
2. **Design.** The reader learns each part of LevelUp and the trade-offs behind it.
3. **Interview.** The reader can present LevelUp as a system design answer.

## Decisions already made
| Question | Answer |
|---|---|
| Detail | Real design (real routes, file names, data shapes, limits). No secrets, no IP, no key names, no user names, no hosting size. |
| Order | Guide first (`docs/guides/se-lusys.md`). Review. Then build the branch. |
| Size | 18 skills, each 3 to 4 parts. |
| Reader | Five years as a data scientist. Knows Python. Needs the judgement and the web basics. Also interview preparation. |

## Branch
- id `lusys`, title "LevelUp Design", emoji 🏗️, colour not used by another branch.
- Source guide: `docs/guides/se-lusys.md`. Chapters: `content/se/lusys/NN.md`.

## Overlap with existing branches
These branches already exist. The new track must link to them and not repeat them.

| Existing branch | What it covers | What this track does |
|---|---|---|
| `net` (15 skills) | Layers, TCP/UDP, DNS, HTTP, TLS, certificates, Let's Encrypt, reverse proxies, CDNs | Part A is a short primer in LevelUp's terms. It says "go deeper in `net`" for each topic. |
| `auth` (12 skills) | Passwords, sessions, tokens; a capstone about LevelUp auth | Skill 10 gives the LevelUp view only and links to `auth`. |
| `sysd` (12 skills) | systemd; a capstone to deploy LevelUp | Skill 12 gives the deploy pipeline and links to `sysd`. |
| `keys` (5 skills) | Deploy keys, auto-deploy | Skill 12 links to it. |

## Outline: 18 skills

### Part A. Primer (4 skills): what LevelUp stands on
1. **One request, end to end.** Type `levelrise.org`. DNS gives an IP. TCP opens a connection (ports, three-way handshake, why it is reliable). Latency numbers. Where each step lives in LevelUp.
2. **HTTP in practice.** Methods, status codes (200, 304, 401, 403, 409, 413, 429), headers, cookies, `Cache-Control`, ETag. HTTP/1.1 vs 2 vs 3 (QUIC, UDP). Real LevelUp calls as examples.
3. **HTTPS and TLS.** Why HTTPS. The handshake in plain words. Certificates and Let's Encrypt. HSTS. What Caddy does for us. Why PWA, service workers and the microphone need HTTPS.
4. **Proxies, load balancers and CDNs.** What a reverse proxy does. Caddy in front of one app. What a load balancer adds. When a CDN pays off. What we do not use, and why.

### Part B. LevelUp, component by component (13 skills)
5. **Requirements and numbers.** What the app must do. What it must be (offline, cheap, simple, safe). Back-of-envelope estimate: users, requests, bytes. The one-environment decision.
6. **The big picture.** All components and arrows on one diagram: browser or Android WebView, service worker, Caddy, FastAPI, data folder, content files, audio, Groq, GitHub. A walk through one lesson and one sync.
7. **The client.** Plain JavaScript PWA, no build step. Router, views, step engine. Why no framework. What this costs and what it saves.
8. **Offline and caching.** The service worker. Three strategies in use: network first for the shell, cache first for audio, stale-while-revalidate for reading. Cache versions (`a1-shell-vN`). Cache headers on the server.
9. **What we store.** The learner state (one JSON per learner per course), `users.json`, `auth.json`, `sessions.json`, backups, bug reports, ask logs. Content files and audio. What is on the device and what is on the server. Sizes. What we never store.
10. **Sync and conflicts.** `updated` and `syncBase`. Pending local changes. The 409 reply. The merge rules by data kind (union, last reviewed, higher value). Why this is a small CRDT-like design. Failure cases.
11. **The learning engine.** Spaced repetition (SM-2 style) with two schedules per word. Grades. Mixed review and Practice. Why Practice never changes dates. XP, levels, quests, penalties.
12. **The content pipeline.** Sources in git, build scripts, generated JSON, audio from text to speech with content-hash file names. Why audio is not in git. Per-course profiles. How a new course or skill tree enters the app.
13. **The server and API.** FastAPI. Route groups. Validation. A write lock for each learner and atomic writes. One backup a day. Limits (5 MB body). Request log. Why files and not a database, and the signs that it is time to change.
14. **Accounts and security.** LevelUp's view only: PBKDF2, sessions in an HttpOnly cookie, hashed tokens, login throttling, the `_` developer accounts, privacy choices. Links to `auth`.
15. **The AI helper.** Study helper, grading and translation. A hosted model behind our own endpoint. Rate limits, daily caps, answer cache, logs, cost control, failure handling. Why the key stays on the server.
16. **Deploy and operations.** One environment. systemd and Caddy. Git tags as versions. Push to main, CI, deploy, health check, roll back. Logs and backups. Links to `sysd` and `keys`.
17. **The native Android app.** A WebView shell around the same web app. The JavaScript bridge. Widgets, reminders, self-update. A Kotlin core that is checked against the JavaScript with golden tests. Why not a rewrite.

### Part C. Judgement and interview (1 skill, the boss)
18. **Boss: grow it 100 times, then explain it.** What breaks first, in order. How to answer "design a learning app" in 35 minutes using LevelUp as the story. A failure-mode table. A final review.

Total: 4 + 13 + 1 = 18 skills. Scaling content sits inside the boss. A separate scaling skill would make 19.

## Writing rules
- Each chapter: 800 to 1,200 words, 4 or more `###` sections, a worked example, a "What if it breaks" or "Trade-off" box, and a self-check with answers.
- Every chapter has one diagram idea. Simple SVG or table.
- Say the numbers. Name the trade-off. Say when we would change the design.
- Facts come from the code and the project docs. Every number is checked in the repo before it goes in.
- Interview skills end with "How to say it" and likely follow-up questions.
- Never include: secrets, IP, key names, user names, hosting plan, private paths outside the repo.
- Plain English. Short sentences.

## Work plan
1. You approve this outline (or change it).
2. I write the guide in `docs/guides/se-lusys.md`, a few chapters at a time. You can review the early chapters while I write the rest.
3. After your review: `split_doc.py`, tree spec (`_tree.json`), build, quiz questions (4 to 8 per skill), the scratch-server check.
4. Update `PROJECT_LOG.md`. No commit without your word.

## Questions for you
1. **Primer size.** Four short skills that link to `net`, or a full separate primer? I recommend four short skills. `net` already has 15.
2. **Scaling.** Keep scaling inside the boss (18 skills), or make it its own skill (19)?
3. **Quizzes.** Write practice questions for all skills, as the other branches do?
