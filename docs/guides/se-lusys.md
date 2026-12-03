# LevelUp System Design

## How to use this track

This track explains one real system from the inside: LevelUp, the learning app you are using now. It shows every part, how the parts connect, what the system saves and why, and what would break if it grew.

**Who it is for.** You can write code and work with data. You may not know how a web request really travels, or how a small web app is put together. The track gives you the basics first. Then it walks through LevelUp part by part. It ends with the question that interviews ask: "How would you scale it, and how would you explain it?"

**Three ways to use it.**
- **Primer.** Read skills 1 to 4. They explain DNS, TCP, HTTP, HTTPS, proxies and CDNs in the terms LevelUp uses. For more depth on each topic, open the *Networking & HTTPS* branch.
- **Design.** Read skills 5 to 17. Each one covers one part of LevelUp: the client, offline mode, the data, sync, the learning engine, the content pipeline, the server, accounts, the AI helper, deploys and the Android app.
- **Interview.** Skill 18 puts it together. Every design skill also ends with a "How to say it" part and likely follow-up questions. Use them to practise out loud.

**What you will not find here.** Passwords, keys, server addresses, private data or the size of the server. The design is real. The secrets stay secret.

**How every skill is built.**
- The idea, in plain words.
- The real LevelUp version: real routes, file names, limits and numbers.
- A trade-off: what we chose, what we gave up, and when we would change it.
- A self-check with answers.

**One rule for system design.** Every choice has a reason and a price. A good answer names both. LevelUp is small on purpose: a few learners, one developer, one small server. Many choices here are right for that size and wrong for a bigger one. The track says which is which.

**Where to go deeper.**
- Networking: the *Networking & HTTPS* branch.
- Passwords, sessions and tokens: the *Authentication & Security* branch.
- Services on Linux: the *systemd & Supervisor* branch.
- Deploy keys and auto-deploy: the *SSH Keys & Deploys* branch.

## 1. One request, end to end

You open `levelrise.org` and a lesson appears. About a dozen things happen in a fraction of a second. This skill follows one request from your phone to the server and back. It uses real LevelUp names, so later skills can point at each step.

### The journey in six steps

1. **Your browser checks its cache.** If it already holds the file and the file is still fresh, it does not use the network.
2. **DNS turns the name into an address.** A computer cannot connect to `levelrise.org`. It needs an IP address, such as a number in four parts. DNS is the phone book that gives it.
3. **TCP opens a connection** to that address on port 443.
4. **TLS makes the connection private.** This is the "S" in HTTPS. Skill 3 explains it.
5. **The browser sends an HTTP request.** For example: "give me `/api/auth/me`".
6. **The server answers.** The answer has a status code, headers and a body.

Each step takes time. The total is what you feel as "fast" or "slow".

### DNS: name to address

DNS has records. LevelUp needs only simple ones. An **A record** maps a name to an IPv4 address. The records live at a DNS provider. The browser asks a resolver (usually your ISP or a public one), and the resolver finds the answer and keeps it for a while. That keep time is the **TTL**.

Why this matters for design:
- DNS is a single point of failure that you do not run. If the records are wrong, nothing works, even with a perfect server.
- A low TTL lets you move to a new server quickly. A high TTL saves lookups.
- LevelUp has several names. Old names redirect to the main one, so old links and old app copies still work.

### TCP: a reliable pipe

IP sends packets. Packets can arrive late, twice, out of order, or never. **TCP** sits on top and fixes this. It numbers the packets, asks for missing ones again, and puts them back in order. The result looks like a clean pipe.

Before data can flow, the two sides do a **three-way handshake**:
1. Client to server: "SYN" (I want to talk).
2. Server to client: "SYN-ACK" (OK, I am ready).
3. Client to server: "ACK" (good, here we go).

This costs one **round trip**. A round trip is the time for a message to go to the server and back. Add a TLS handshake and a first request, and a new connection needs two or three round trips before the first byte of the answer.

A **port** picks the program on the server. Port 443 is HTTPS. Port 80 is plain HTTP. On the LevelUp server, only Caddy listens on 80 and 443. The app itself listens on port 8000, but only on the machine's own loopback address (`127.0.0.1`). Nobody on the internet can reach port 8000 directly. A firewall allows only SSH, 80 and 443.

### Latency: the numbers to remember

Speed of light in fibre sets a floor. These numbers are approximate and good enough for design talk:

| Step | Rough time |
|---|---|
| Memory read | 100 nanoseconds |
| Read 1 MB from an SSD | 1 millisecond |
| Round trip inside one data centre | 0.5 milliseconds |
| Round trip across a continent | 40 to 80 milliseconds |
| Round trip between continents | 100 to 250 milliseconds |

LevelUp's server sits in one region. A learner far away pays 150 ms or more per round trip. So LevelUp avoids round trips: it saves progress after a short delay and sends one request, it keeps lessons on the device, and it caches the app so a page opens with no network at all.

### Trade-off: one region, no CDN

One region is simple and cheap. It is slower for far learners and has no backup region. For a handful of learners that is fine. With thousands of learners across the world you would put static files on a CDN (skill 4) and think about a second region.

### How to say it

"A request does a DNS lookup, a TCP handshake, a TLS handshake and then HTTP. Each step costs a round trip, so I reduce round trips: cache static files, reuse connections, and send fewer, bigger requests."

Likely follow-ups:
- *What is the difference between TCP and UDP?* TCP gives a reliable ordered stream with a handshake. UDP sends single packets with no promise. HTTP/3 uses UDP and adds its own reliability (skill 2).
- *What does a low TTL do?* It lets DNS changes spread fast, at the price of more lookups.

### Self-check

1. Name the six steps of a first visit.
2. Why is port 8000 not reachable from the internet?
3. A learner is 150 ms from the server. A new connection needs 3 round trips before the answer starts. How long is the wait, at least?

**Answers.**
1. Cache check, DNS, TCP, TLS, HTTP request, server answer.
2. The app listens only on the loopback address, and the firewall allows only SSH, 80 and 443. Only Caddy can reach it.
3. 3 × 150 ms = 450 ms, before the server's own work and the data transfer.

## 2. HTTP in practice

HTTP is the language of the web: a request and a reply. This skill covers what you need to read LevelUp's API and to answer HTTP questions in an interview. It uses real calls.

### Anatomy of a request and a reply

A request has a **method**, a **path**, **headers** and sometimes a **body**. A reply has a **status code**, **headers** and a body.

Real examples from LevelUp:

| Call | Meaning |
|---|---|
| `GET /api/auth/me` | Who am I? Replies 200 with the profile, or 401 when logged out. |
| `POST /api/auth/login` | Log in. The body holds the username and password. |
| `GET /api/state/{id}?c={course}` | Read my progress for one course. |
| `PUT /api/state/{id}?c={course}` | Save my progress for one course. |
| `GET /api/health` | Is the server up? Which version? |

**Methods** say what you want. GET reads and changes nothing. PUT replaces a whole thing. POST asks the server to do something. Saving progress is a PUT because the call sends the whole state and replacing it twice gives the same result. We call this **idempotent**: safe to repeat. That matters on a bad network, where a request may be sent twice.

### Status codes LevelUp uses

| Code | Meaning | Where LevelUp uses it |
|---|---|---|
| 200 | OK | A normal answer |
| 304 | Not modified | The app file has not changed, so the browser keeps its copy |
| 400 | Bad request | A saved state that is not valid |
| 401 | Not logged in | `GET /api/auth/me` with no session |
| 403 | Not allowed | Another learner's data, or an old copy of the app |
| 409 | Conflict | A save that is older than what the server holds (skill 10) |
| 413 | Too large | A body over 5 MB |
| 429 | Too many requests | Too many logins, sign-ups, reports or AI calls |

Pick the code that tells the client what to do next. A 409 means "merge and try again". A 401 means "log in". A 429 means "wait".

### Headers, cookies and caching

**Cookies.** After login the server sets a cookie named `lu_session`. It is **HttpOnly** (JavaScript cannot read it), **SameSite=Lax** (not sent on most cross-site requests), and **Secure** on HTTPS (never sent over plain HTTP). It lives 90 days. The browser sends it back on every request. Skill 14 covers what is inside.

**Caching.** Two headers do most of the work:
- `Cache-Control` tells the browser how long it may keep a file. LevelUp sends `no-cache` for app files. That does not mean "do not store". It means "ask me before you reuse it". Audio files get `max-age=31536000, immutable` (one year, never changes), because their names are content hashes.
- `ETag` is a fingerprint of the file. The browser sends it back. If the file is the same, the server answers **304** with no body. The check costs one small round trip and saves the download.

So an app update reaches everyone on the next open, and an unchanged file costs almost nothing.

### HTTP/1.1, HTTP/2 and HTTP/3

| Version | Key idea | What it fixes |
|---|---|---|
| 1.1 | One request at a time per connection | Needs many connections |
| 2 | Many requests share one connection (multiplexing), headers compressed | Fewer connections, less waiting |
| 3 | Runs on QUIC over UDP | A lost packet blocks only its own stream, and a new connection is faster |

HTTP/2 still sits on TCP. One lost packet can stall all streams, which is called head-of-line blocking at the TCP level. HTTP/3 moves to QUIC to remove it. Caddy speaks HTTP/2 and HTTP/3 by default, so LevelUp gets them without extra code.

### Trade-off: a plain JSON API, not GraphQL or gRPC

LevelUp uses plain HTTP with JSON. It is easy to debug in a browser and easy to test with `curl`. The price is that the client may over-fetch and there is no strict schema in the wire format. FastAPI adds a schema on the server side (skill 13). For this app that is enough.

### How to say it

"I use standard HTTP semantics: GET to read, PUT to replace, and status codes the client can act on. 409 triggers a merge, 401 triggers login. Caching is done with ETag and Cache-Control, so unchanged files cost a 304."

Likely follow-ups:
- *Why PUT and not POST for saving?* The call is idempotent, so retries are safe.
- *What does `no-cache` mean?* Store it, but check with the server before using it.

### Self-check

1. Which header lets the server answer 304?
2. Why is saving progress a PUT?
3. What does HttpOnly protect against?

**Answers.**
1. `ETag` (the browser sends it back as `If-None-Match`).
2. It replaces the whole state, so sending it twice is the same as once. A retry cannot hurt.
3. A script injected into the page cannot read the session cookie.

## 3. HTTPS and TLS

HTTPS is HTTP inside an encrypted connection. LevelUp needs it for more than privacy. The browser only allows service workers, app install and the microphone on secure pages. This skill explains the handshake in plain words and what Caddy does for us.

### What TLS gives you

TLS gives three things:
1. **Privacy.** Nobody on the path can read the data.
2. **Integrity.** Nobody can change the data without being noticed.
3. **Identity.** You know you reached the real `levelrise.org`, not a copy.

Without TLS, anyone on a shared Wi-Fi could read a session cookie and use it. That attack is called session hijacking.

### The handshake in plain words

1. The client says hello and lists the encryption methods it knows.
2. The server picks one and sends its **certificate**.
3. The client checks the certificate (next section).
4. Both sides agree on a shared secret using a key exchange. An eavesdropper who sees the whole talk still cannot compute the secret.
5. From now on both sides encrypt with fast symmetric keys derived from that secret.

The slow, clever maths is used only to agree on a key. The data itself uses fast encryption. In TLS 1.3 the handshake takes one round trip, and a returning client can resume with fewer.

### Certificates and trust

A **certificate** is a signed statement: "this public key belongs to `levelrise.org`." A **certificate authority (CA)** signs it. Your browser ships with a list of CAs it trusts. It checks three things: the signature chain leads to a trusted CA, the name matches, and the dates are valid.

**Let's Encrypt** is a free CA. It uses a protocol called **ACME**. The server proves it controls the name, and the CA issues a certificate that lasts about 90 days. Renewal must be automatic.

**Caddy** does all of this for LevelUp. We write the site name in the config file. Caddy asks for the certificate, installs it and renews it before it expires. Nobody on the team handles a certificate file.

### HSTS and secure cookies

**HSTS** is a header that says: "For the next year, only use HTTPS for this site." LevelUp sends `Strict-Transport-Security: max-age=31536000`. After the first visit the browser refuses plain HTTP, even if a link says `http://`.

The `Secure` flag on the session cookie works the same way: the cookie never travels over plain HTTP.

### Why the browser requires HTTPS

Some features are powerful: service workers can intercept every request, the microphone hears the user. The browser allows them only on a **secure context**: HTTPS, or `localhost` for development. This is why LevelUp's offline mode, install button and speaking practice all need HTTPS.

### Trade-off: TLS ends at the proxy

TLS ends at Caddy. From Caddy to the app the traffic is plain HTTP, but it stays inside one machine on the loopback address. That is safe for one server. With several servers on a network you may need TLS inside too.

### How to say it

"HTTPS gives privacy, integrity and identity. A certificate from a trusted CA proves the name. We use Let's Encrypt through Caddy, so issue and renewal are automatic, and HSTS keeps browsers on HTTPS."

Likely follow-ups:
- *What happens when a certificate expires?* Browsers show a full-page warning. Automatic renewal prevents it. Monitor it anyway.
- *Why not self-signed certificates?* No browser trusts them, so every user sees a warning.

### Self-check

1. What three things does TLS give?
2. Why does the handshake use public-key maths only at the start?
3. Name two browser features that need HTTPS.

**Answers.**
1. Privacy, integrity and identity.
2. Public-key maths is slow. It is used to agree on a key. Fast symmetric encryption then protects the data.
3. Service workers (offline mode) and the microphone. App install also needs it.

## 4. Proxies, load balancers and CDNs

Between the browser and the app code there are often other machines. This skill explains the three common ones: the reverse proxy, the load balancer and the CDN. It shows which one LevelUp uses and which it does not.

### The reverse proxy

A **reverse proxy** accepts requests for the app and passes them on. LevelUp uses Caddy for this. The config for the main site is two words of substance: `reverse_proxy 127.0.0.1:8000`.

What the proxy does for LevelUp:
- **Ends TLS** and handles certificates.
- **Compresses** replies with zstd or gzip.
- **Adds security headers**: HSTS, `nosniff`, a referrer policy, and it hides the server name.
- **Redirects** the old names to the main site and keeps the path, so old links keep working.
- **Hides the app.** The app listens only on the loopback address.

The proxy tells the app who really called. Caddy sets `X-Forwarded-For` (the client address) and `X-Forwarded-Proto` (http or https). The app reads these for rate limits and to decide whether to set the `Secure` flag on cookies. This works only because nothing can reach the app except through Caddy. If the app were open to the internet, anyone could fake these headers.

### The load balancer

A **load balancer** spreads requests over several copies of the app. It also removes sick copies from the pool by checking a health endpoint. LevelUp has **one** copy, so it needs no load balancer.

Adding a second copy is not free. LevelUp's design assumes one process:
- Locks that protect saves live in the process's memory.
- Rate-limit counters and login counters live in memory.
- State files sit on one disk.

Before a second copy could run, these need shared storage (a database or shared cache). Skill 18 walks through the order of changes.

### The CDN

A **CDN** is a network of servers near users. It keeps copies of static files and serves them from the nearest place. The win is speed and less load on the origin.

LevelUp has about 100 MB of audio plus app and course files. Audio is perfect CDN material: files never change, and the names are content hashes. The app does not use a CDN today. The phones cache audio for a year, and the service worker keeps it too. Each learner downloads a clip once.

When a CDN would pay off:
- Many learners far from the server.
- A traffic spike on static files.
- A need to protect the origin from attacks.

### Choosing

| Tool | Solves | LevelUp today |
|---|---|---|
| Reverse proxy | HTTPS, compression, headers, hiding the app | Yes (Caddy) |
| Load balancer | More than one copy, health checks | No (one copy) |
| CDN | Distance and static load | No (long cache instead) |

A good design adds each tool when the problem appears, not before. Each one adds cost, config and new ways to fail.

### How to say it

"I start with a reverse proxy: it handles TLS, compression and headers. I add a load balancer when one copy is not enough or when I need zero-downtime deploys. I add a CDN for static files when users are far away. Before that, long cache headers do most of the work."

Likely follow-ups:
- *What breaks when you add a second app server?* Anything kept in process memory: locks, counters, caches, sessions if stored locally.
- *Where do you terminate TLS?* At the edge proxy for simplicity.

### Self-check

1. Why can the app trust `X-Forwarded-For`?
2. Name two things in LevelUp's memory that stop it from running as two copies.
3. Why is audio a good CDN candidate?

**Answers.**
1. Only Caddy can reach the app. Caddy sets the header itself.
2. Per-learner save locks and rate-limit counters (login, sign-up, bug reports, AI calls).
3. The files never change and their names are content hashes, so they can be cached for a year and copied anywhere.

## 5. Requirements and numbers

Every system design starts with two lists: what the system must do, and how well it must do it. Then you estimate the numbers. This skill does that for LevelUp, and explains the one decision that shapes the rest: there is only one environment.

### What LevelUp must do

**Functional requirements** are the features:
- Teach: lessons with cards, audio and exercises. Courses are German, French, a Software Engineering skill tree, a Mathematics skill tree, Data Science and a personal "Hunter's Path" for habits.
- Remember: spaced-repetition reviews, so words come back before they fade.
- Motivate: XP, levels, ranks, streaks, daily quests, diamonds.
- Connect: a party where learners compare progress and run team goals.
- Help: an AI helper for a question about the card on screen.
- Listen to bugs: a button on every screen sends a report with a snapshot.

### How well: the non-functional requirements

These shape the design more than the features do.

| Requirement | What it means for LevelUp |
|---|---|
| Works offline | A phone on a bus must open a lesson and save progress. Sync later. |
| Never lose progress | A learner's streak is precious. Saves must be safe, and a merge must never drop work. |
| Cheap to run | One small server. No paid services except an AI call that is capped. |
| Simple to run alone | One developer. Few moving parts. Easy deploy and rollback. |
| Installable | A web app first, an Android app on top. |
| Private | No e-mail stored. Passwords hashed. Learners see only their own data. |
| Fast enough | A lesson card appears instantly. A save can take a second. |

When two requirements pull against each other, the design shows what the team valued. "Works offline" and "never lose progress" pushed the design to keep a full copy of the state on the device and to merge on sync (skill 10). "Cheap" and "simple" pushed it to use files, not a database (skill 13).

### Back-of-envelope numbers

An estimate does not need to be exact. It needs to show which parts matter. These are **assumptions** for a thought exercise, not measurements.

Assume 100 learners, each active 20 minutes a day.
- A learner's state is plain JSON. It grows with the words learned. Assume 100 KB.
- The app saves 600 ms after the last change. Assume 30 saves in a 20-minute session.
- Each save sends the whole state: 30 × 100 KB = 3 MB per session.
- 100 learners × 3 MB = 300 MB of upload a day. That is about 3.5 KB per second on average. A tiny server handles it.

Two things stand out:
1. **Requests per second are tiny.** 100 learners × 30 saves = 3,000 saves a day, about one every 30 seconds. Even at 100 times more learners, peak traffic is a few requests per second per CPU core.
2. **Sending the whole state is wasteful.** It is simple and safe. It is also the first thing to change if bandwidth matters (skill 18).

Storage: 100 learners × a few courses × 100 KB = tens of MB. The audio (about 100 MB) and course files (a few MB) are bigger than all progress together, and they are static.

The lesson: the load is small. The hard parts are **correctness** (sync, merge, no lost progress) and **simplicity**, not throughput.

### The one-environment decision

LevelUp has no staging copy. There is one live app. The team tests on live with developer accounts: names that start with `_`. Sign-up refuses such names, so only code can create them. The user list hides them from ordinary learners.

Why:
- A second environment doubles deploy steps, config and drift. It proves less than it seems, because staging has no real data or traffic.
- The real risk of testing live is touching real learners' data. So the design isolates test **data**, not test servers.
- Other safety nets exist: versioned release tags (rollback is a redeploy), one backup per learner per day, atomic writes, a service that restarts when it crashes, and a local scratch server for risky changes.

When to change: paying users, several developers, or data changes that cannot be undone. Then add staging, feature flags and canary releases.

### How to say it

"First I ask what it must do and how well. For this app the key requirements are offline use and never losing progress, and it must be cheap and simple for one developer. The load is small, so I optimise for correctness and simplicity, not throughput. I note the assumptions and say when I would change them."

Likely follow-ups:
- *How many users can it serve?* Say your assumptions. The CPU is not the limit at this size. Whole-state saves and in-process locks are the first limits.
- *Isn't testing in production bad?* Only without isolation. Synthetic users in production are a known pattern.

### Self-check

1. Name three non-functional requirements of LevelUp.
2. With the assumptions above, how much does one 20-minute session upload?
3. Why does LevelUp isolate test data and not test servers?

**Answers.**
1. Any three of: works offline, never lose progress, cheap, simple to run alone, installable, private.
2. 30 saves × 100 KB = 3 MB.
3. With few users and one developer, a second server costs more than it protects. The real risk is touching real learners' data, so the `_` accounts remove that risk.

## 6. The big picture

This skill draws the whole system on one page. Later skills zoom into each box. Keep this picture in your head. It is also the first thing to draw in an interview.

### The components

| Component | What it is | Where it runs |
|---|---|---|
| Web app | Plain JavaScript PWA. Screens, lesson engine, learning logic | In the learner's browser |
| Service worker | A script that caches the app and audio and serves them offline | In the browser |
| Device storage | `localStorage` holds a copy of the learner's state | In the browser |
| Android app | A WebView shell around the same web app, plus widgets and reminders | On the phone |
| Caddy | Reverse proxy: HTTPS, compression, headers, redirects | On the server |
| FastAPI app | The API and the static file server | On the server |
| Data folder | JSON files: accounts, progress, backups, logs | On the server's disk |
| Course content | Generated JSON and audio files, served as static files | On the server's disk |
| AI provider | A hosted language model, called only from the server | Outside |
| GitHub and CI | Source code, tests, release tags, automatic deploy | Outside |

### One picture

```
 Browser / Android WebView                         Server (one machine)
 +-----------------------------+                   +-----------------------------+
 | web app  <->  localStorage  |   HTTPS           | Caddy (80, 443)             |
 |   |                         +------------------>|   |  reverse_proxy           |
 | service worker (cache)      |                   |   v  127.0.0.1:8000         |
 +-----------------------------+                   | FastAPI app                 |
                                                   |   +-> static files (app/)   |
 GitHub --push--> CI --ssh--> deploy script ------>|   +-> data folder (JSON)    |
                                                   |   +-> AI provider (HTTPS)   |
                                                   +-----------------------------+
```

### Two requests to trace

**One lesson (mostly local).**
1. The learner opens the app. The service worker serves the shell from cache and checks the network for a newer one.
2. The app reads the state from `localStorage` and the course file from the server (or from cache).
3. The learner answers cards. Each answer changes the state in memory. The app writes the state to `localStorage` at once.
4. 600 ms after the last change, the app sends the whole state to `PUT /api/state/{id}?c={course}`.
5. The server checks the session cookie, checks the learner owns the id, checks the state is not older than the saved one, writes the file and returns `ok`.

Nearly everything in a lesson happens on the device. The server only stores and syncs. That is why the app works offline.

**One review with audio.**
1. The learner taps a word. The app asks for `audio/<hash>.mp3`.
2. The service worker looks in the audio cache. It finds the file, or fetches it once and keeps it.
3. The server sends the file with a one-year cache header.

### Where the logic lives

| Logic | Lives in | Why |
|---|---|---|
| Spaced repetition, XP, levels | The client | Works offline; no server round trip per answer |
| Merge of two copies | The client | The client has both copies at sync time |
| Authentication, rate limits, storage | The server | Must not trust the client |
| AI calls and the API key | The server | The key must stay secret |

The rule: put logic where it must be trusted (server) or where it must work without a network (client).

### Trade-off: a fat client

The client decides almost everything about progress. The server trusts the saved state, except for shape checks. A learner who edits their own state could give themselves XP. Here that harms only themselves, so it is accepted. A game with prizes or a leaderboard for real money would need server checks.

### How to say it

"Browser or Android shell on one side. Caddy and one FastAPI process on a single machine on the other. State is a JSON document per learner per course. The client does the learning logic and works offline, and the server stores, syncs and guards secrets."

Likely follow-ups:
- *Where would you put a database?* Between FastAPI and the data folder, when file storage stops being enough (skill 13).
- *What is the single point of failure?* The one server. A restart takes seconds; a lost disk would lose everything not backed up elsewhere.

### Self-check

1. Which component keeps the app working with no network?
2. Why does the AI key live only on the server?
3. What is the risk of a fat client, and why is it accepted here?

**Answers.**
1. The service worker (cache) together with the state copy in `localStorage`.
2. Any key in the client can be read by any user. The server calls the provider and never sends the key out.
3. A learner can edit their own state. It harms only themselves, since there is no prize or public ranking that depends on it being honest.

## 7. The client

LevelUp's front end is plain JavaScript. There is no build step, no framework and no bundler. This skill explains how it is organised, why that works at this size, and what it costs.

### The shape of the code

The app is a set of ES modules in `app/js/`. Each file has one job:

| File | Job |
|---|---|
| `store.js` | The state object, saving, sync, the spaced-repetition scheduler, XP and levels |
| `lesson.js` | The exercise engine: all step types, the review builder, the finish screen |
| `app.js` | The router and the screens (home, path, words, settings, readers) |
| `games.js` | Mini games |
| `practice.js` | The Practice page |
| `merge.js` | Merging two copies of the state |
| `lang.js` | Rules for each language: articles, accents, speech language |
| `audio.js` | Playing clips, with a fallback to the browser's voice |
| `nav.js`, `hero.js`, `tour.js`, `ask.js`, `remind.js`, `cardtime.js`, `bugreport.js` | Small helpers |

The biggest files are `app.js` and `lesson.js` (a few thousand lines each). The server has about 1,200 lines in its main file.

### The router

The app uses the part of the URL after `#`. `#/today` is the home page, `#/practice` the Practice page, `#/games` the games. A function called `route()` reads the hash, chooses a view function from a lookup table, and calls it. A view builds HTML as a string, puts it into the page and wires up the buttons.

Why hash routes: they need no server support. The browser never sends the part after `#` to the server, so the server only has to serve one page. Back-button support comes from the history API.

### The lesson engine

A lesson is a list of **steps**. Each step is a small object, such as `{ t: "mc", w, dir, key }`. The runner shows step `i` by looking up a renderer by its type `t`. When the learner answers, one function records the result, updates the stats and decides whether to ask the step again later.

Adding a new exercise means two things: a function that **builds** steps, and a **renderer**. The runner does not change. This pattern is a small version of the "strategy" pattern, and it kept the engine open to new exercise types (dictation, unscramble, odd one out) without rewriting it.

### The state object

One object, `S`, holds everything about one learner in one course: words and their schedules, XP by date, finished lessons, settings. Every change calls `save()`. It stamps `S.updated`, writes a copy to `localStorage` and schedules a sync (skill 10). The rest of the app reads `S` directly.

This is simple and fast. The price is that any code can change any part of the state. Discipline and tests keep it safe.

### No build step: the trade-off

| Gain | Cost |
|---|---|
| Deploy is copying files. No toolchain to break | No type checking in the browser code |
| What you edit is what runs, so debugging is direct | No tree shaking or minifying; files are sent as they are (gzip helps) |
| Nothing to upgrade or audit in `node_modules` | You write the router and the view code yourself |
| Fast start for a new reader of the code | Big files, because there are no framework conventions to split them |

At LevelUp's size a framework would add more than it gives: a toolchain, dependency updates and a bundle step. If the team grew or the UI got far more complex, a framework with types would pay off. The signs: many bugs from state changing in unexpected places, and new developers losing time in large files.

One more cost shows up in the offline layer. The service worker must list the shell files it caches. When a file is added (like `practice.js`), the list must change, and the cache version name must be bumped, or phones keep old code. Skill 8 covers this.

### How to say it

"The client is a plain JavaScript PWA with a hash router and a step-based lesson engine. State is one JSON object saved on every change. I chose no framework and no build step because the app is small and one person maintains it. I would switch to a framework with types when the team or UI grows."

Likely follow-ups:
- *How would you test it?* Run the real modules in a simulated browser (jsdom) and drive them through clicks. Compare ported logic against golden outputs.
- *Why not React?* It needs a build and adds weight. It solves problems this app does not yet have.

### Self-check

1. How does the router choose a screen?
2. What two things do you write to add a new exercise type?
3. Give one cost of having no build step.

**Answers.**
1. It reads the part of the URL after `#` and looks up a view function in a table.
2. A builder that makes the step objects and a renderer for that step type.
3. No type checking, no minifying, or you write the router yourself. Any one is correct.

## 8. Offline and caching

LevelUp opens on a phone with no network. A service worker makes that possible. This skill explains the three caching strategies the app uses, why each fits its files, and how updates still reach users.

### What a service worker is

A **service worker** is a script the browser runs in the background, apart from the page. It sits between the page and the network. Every request from the page goes through it. It can answer from a cache, go to the network, or both. It needs HTTPS.

Three events matter:
- **install**: the worker is new. LevelUp downloads the list of shell files into a cache (`a1-shell-vN`).
- **activate**: the worker takes over. It deletes old caches except the current shell, audio and content caches.
- **fetch**: every request. The worker picks a strategy.

### Strategy 1: network first, cache as fallback (the app shell)

For `index.html`, the JavaScript files and the styles, the worker tries the network. If it works, it stores the reply in the cache and returns it. If the network fails, it returns the cached copy.

Why: updates must arrive. A learner who opens the app online always gets the newest code. A learner offline gets the last good copy.

### Strategy 2: cache first (audio)

For audio clips, the worker looks in the audio cache first. On a miss it fetches the clip, stores it, and returns it.

Why: a clip never changes. Its file name is a hash of its content. So a cached clip is always right, and replaying it costs no network.

### Strategy 3: stale while revalidate (reading content)

For the reading files of the Software Engineering and Mathematics trees, the worker returns the cached copy at once and refreshes it in the background.

Why: the reader opens instantly, even offline, and the next visit gets any fix. A small risk: the learner may see a slightly old version once.

### What is not cached: the API

Requests that contain `/api/` are never cached. Progress must come from the server or from the local copy that the app manages itself. Caching an API reply in the service worker could show stale or another learner's data.

### Updates and the cache name

The shell cache has a name with a version: `a1-shell-v134`. The rule: **when any shell file changes, bump the number.** A new name means a new cache, the old one is deleted on activate, and every phone gets the new files. If you forget, phones may keep serving old code from the cache.

Two sources of staleness exist, so LevelUp uses two layers:
- The server sends `no-cache` and ETags for app files. The network check is cheap.
- The worker's shell list and version name decide what is available offline.

### Offline flow, step by step

1. No network. The learner opens the app. The worker serves the shell from cache.
2. The app loads the state from `localStorage`.
3. The learner studies. Each change updates `localStorage` and marks the state as **pending**.
4. The push to the server fails. The app keeps the pending mark and retries later.
5. The network returns. The app syncs: if only the device changed, it uploads. If both changed, it merges (skill 10).

The first visit ever needs a network. After that, the app works offline.

### Trade-off: what to precache

LevelUp precaches the small shell, not the course files or audio. The audio is about 100 MB, which is too much to force on every phone. Clips download as they are played. The price is that a learner offline can only hear clips they have played before. A "download this lesson" button would fix that, at the cost of storage and more code.

### How to say it

"The service worker uses a different strategy for each kind of file. Network first for code, so updates arrive. Cache first for audio, because the names are content hashes. Stale while revalidate for reading. The API is never cached. Offline writes go to local storage and sync later."

Likely follow-ups:
- *How do you ship an update?* Change the files and bump the cache name. The new worker installs, activates and removes the old cache.
- *What if a user never reopens the app?* They keep the old version until they do. The server must stay compatible with old clients for a while. LevelUp even returns a clear 403 to very old copies.

### Self-check

1. Which strategy do audio files use, and why?
2. Why are `/api/` requests never cached?
3. What must you do when you add a file to the app shell?

**Answers.**
1. Cache first. A clip's name is a content hash, so it never changes.
2. Cached API replies could be stale or belong to someone else. The app manages its own local copy of the state.
3. Add it to the worker's file list and bump the shell cache name.

## 9. What we store

A system is its data. This skill lists every piece of data LevelUp keeps, where it lives, who can read it and how long it stays. It also lists what the system never stores. Interviewers often ask for exactly this.

### The learner's state

The most important data is one JSON document for each learner for each course. On the server it is a file named `<id>@<course>.json`. On the device the same document is in `localStorage` under a key like `a1.state.<id>@<course>`.

What it holds, in short:
- **words**: for each learned word, its schedule: interval, ease, repetitions, lapses, due date, first seen, last reviewed, and a second schedule for recognition.
- **xp**: XP by date. **time**: seconds active by date. **hit**: the days the goal was reached.
- **done, bits, parts, tree**: which lessons, lesson parts and skills are finished, with dates.
- **gems, gifts, gemLog**: the diamond balance and its log.
- **settings**: goal, theme, target date and other choices.
- **updated, syncBase**: two numbers used for sync.

The document is plain JSON. It grows with use. The server refuses a body over 5 MB.

### Account data on the server

All files sit in one data folder, set by an environment variable. It is outside the code repository.

| File or folder | Holds |
|---|---|
| `users.json` | Learner ids, display names, colours, avatars |
| `auth.json` | For each learner: salt, password hash, iteration count |
| `sessions.json` | Hashes of session tokens with expiry times |
| `activity.json` | Last login, number of logins, last seen (no IP addresses) |
| `<id>@<course>.json` | The learner's progress for one course |
| `backups/` | One copy of each progress file per day |
| `parties.json`, `party_gates.json` | Parties and shared team goals |
| `bugs/` | Bug reports with a screen snapshot |
| `ask/` | The AI answer cache and a monthly log |
| `cardtime/` | Seconds spent on each card, one line per visit, by month |

Password and session files are readable only by the server's user. They are never served over the web.

### Content and audio

- **Course content**: generated JSON files in `app/data/`. The German content file is about half a megabyte. Skill-tree reading is one small file per chapter, downloaded only when opened.
- **Audio**: about 100 MB of mp3 files in `app/audio/`, named by content hash. Audio is **not** in git.
- **Sources**: the hand-written course sources and the build scripts are in git.

### On the device

- The state copy in `localStorage`.
- Small settings such as the Practice page choices (`a1.practice.<course>`).
- A queue of card-time records waiting to be sent.
- The service worker caches: shell, audio and reading content.

### What we never store

- E-mail addresses. There is no e-mail field.
- Plain passwords. Only salted hashes.
- IP addresses in the activity file.
- What a learner typed in an exercise, in the card-time log. It records only time and card ids.
- Payment data. There is no payment.

Each "no" is a decision. Less data means less to protect and less to explain. The price: no e-mail means no automatic "forgot password". A reset request goes to the admin by hand.

### Retention and backups

- Progress backups: one per learner per course per day. The folder grows over time. A clean-up job is a known task for later.
- Sessions: expire after 90 days.
- AI cache: entries expire after 90 days, and the cache keeps at most 5,000 entries.
- Learners can export their state as a file (Settings) and import it later. That is also their own backup.

### Trade-off: documents, not tables

One JSON document per learner is simple. It matches how the app reads and writes: the whole state at once. The price: no queries across learners ("who studied today?") without reading every file, and no partial updates. A database would add both, at the price of more to run (skill 13).

### How to say it

"The core data is a JSON document per learner per course. It lives on the device and on the server, and I sync them. Account data is a few small files, content is static, audio is addressed by hash. I store as little personal data as possible: no e-mail, only hashed passwords."

Likely follow-ups:
- *How would you add analytics?* Send events to a separate append-only log, as the card-time log does. Do not mix them into the state.
- *What about GDPR deletion?* Delete the learner's files and their rows in the shared files. Few files make this easy.

### Self-check

1. Where is a learner's progress stored, on the device and on the server?
2. Name two things LevelUp deliberately does not store.
3. Why is audio named by content hash?

**Answers.**
1. `localStorage` on the device and a `<id>@<course>.json` file on the server.
2. Any two of: e-mail addresses, plain passwords, IP addresses in the activity file, typed answers in the card-time log.
3. A hash name never changes meaning, so caches can keep a clip for a year, and the same text always gives the same file.

## 10. Sync and conflicts

A learner can study on a phone and on a laptop, with or without a network. Both devices keep a full copy of the state. So two copies can change at the same time. This skill explains how LevelUp finds out, and how it merges the copies without losing work. This is the hardest part of the design.

### The problem

Imagine a learner who studies on a phone in a tunnel (no network) and then on a laptop at home. Both copies grew. If the laptop saves last and replaces the server copy, the tunnel session is lost. If the phone saves last, the laptop session is lost. Either way, the learner loses real work. The streak may break.

Three simple designs and why they fail:

| Design | Problem |
|---|---|
| Last write wins | Silently loses the other device's work |
| Lock the account to one device | Bad on a phone with a bad network |
| Always ask the learner to choose | Confusing, and nobody can judge it |

LevelUp uses a fourth design: detect the conflict, then merge by rules.

### Two numbers: `updated` and `syncBase`

Every state has:
- `updated`: a timestamp. Every `save()` sets it to the current time.
- `syncBase`: the server's `updated` value at the last successful sync.

Two questions decide everything:
- **Did I change since the last sync?** Yes if `updated` is greater than `syncBase`. We call this **pending local changes**.
- **Did the server move since then?** Yes if the server's `updated` is greater than my `syncBase`.

| Pending local | Server moved | Action |
|---|---|---|
| No | No | Nothing to do |
| Yes | No | Upload mine |
| No | Yes | Take the server's copy |
| Yes | Yes | **Merge**, then upload the result |

### When it runs

- **Every change.** `save()` writes to `localStorage` at once and schedules a push 600 ms later. A burst of answers becomes one request.
- **On open.** The app loads the local copy and the server copy, and applies the table above.
- **On return to the app.** When the page comes back to the foreground, the app pulls a newer server copy if there is one.
- **On a 409.** If the server rejects a save because it holds a newer copy, the client gets that copy in the reply, merges, and retries once.

### The server's part

The server does one check inside a lock: if the saved state's `updated` is greater than the incoming one, it answers **409** and returns the saved state. Otherwise it writes the file. The lock makes the check and the write one step, so two phones saving at the same moment cannot both pass.

The server never merges. The client has both copies when a conflict appears, and the merge rules need app knowledge (how to combine two word schedules).

### The merge rules

Each kind of data has a rule that fits what it means:

| Data | Rule |
|---|---|
| Things done (lessons, parts, check-ins) | Union: keep both |
| Word schedules | Per word, take the copy that was reviewed last |
| Numbers per day (XP, reviews, time) | The higher value for each day |
| Game bests and daily game XP | The higher value |
| Diamonds (a balance with a log) | The newer side, plus the other side's logged changes it lacks |
| Deleted items | Removed from the result |
| Settings and the rest | The copy saved last |
| A reset or a restored backup | Newer than the other copy: wins outright |

Rules like "union", "max" and "last writer per key" are safe because the order of merging does not matter and merging twice gives the same result. People call this idea a **CRDT** (conflict-free replicated data type). LevelUp's merge is a small, hand-made version of it. The properties to want: merging A with B gives the same as B with A, and merging again changes nothing.

### Worked example

The last sync set `syncBase = 1000`.
- The phone, offline, learned word X and did 20 XP. Its `updated` is 1500.
- The laptop reviewed word Y, did 30 XP, and saved. The server's `updated` is 1400.
- The phone comes online. Pending local: 1500 > 1000, yes. Server moved: 1400 > 1000, yes. So it merges.
- Result: both X and Y are present. For today, XP is `max(20, 30)`, which is 30.

The XP result shows a limit. If both devices earned XP that day on top of a shared base, the true sum may be higher than the max. LevelUp accepts this: a slightly low XP total is safer than a double count.

### Failure cases to know

- **Clock skew.** `updated` comes from the client's clock. The server compares those numbers. A device with a clock set far in the future would win every conflict. This is a known weakness. A fix is a server-issued version number.
- **Both devices offline for a long time.** Merging still works, because the rules do not depend on timing.
- **A rejected save (401 or 403).** The app keeps the change as pending and uploads it after the next login.
- **Guest mode.** A guest has no account. The state stays on the device only.

### Trade-off

Whole-state sync with client merge is simple and fits an offline-first app. It sends the whole document on each save, which wastes bandwidth. The alternative is to send deltas (an operation log). That is more efficient and more complex, and needs a server that understands operations.

### How to say it

"Each device keeps a full copy. Two numbers, updated and syncBase, tell me whether I have local changes and whether the server moved. If both did, I merge on the client with per-field rules: union for things done, last-reviewed for schedules, max for daily counters. The server only rejects stale writes with a 409. I know the clock-skew weakness and would use server-issued versions."

Likely follow-ups:
- *Why not a database with transactions?* Transactions need a network. Offline-first needs the client to accept writes alone.
- *How do you test it?* With golden cases: two states in, one merged state out.

### Self-check

1. A phone has pending changes and the server did not move. What happens?
2. Why does the server not do the merge?
3. Why is "max per day" a safe rule for XP, even if it undercounts?

**Answers.**
1. The phone uploads its copy.
2. The client holds both copies at the moment of conflict, and the merge needs app rules.
3. Taking the max never counts XP twice, and merging twice gives the same answer. A slightly low total is safer than a double count.

## 11. The learning engine

LevelUp teaches with **spaced repetition**: a word comes back just before you would forget it. This skill explains the scheduler, how reviews choose exercises, and why the Practice mode does not change the schedule. It is the "business logic" of the system.

### Why spaced repetition

Memory fades in a curve. A review right after learning wastes time. A review long after learning finds the word gone. The best moment is just before it fades. Each success makes the next gap longer.

### The scheduler

Each learned word has a small record:
- `ivl`: the current gap in days.
- `ef`: the ease factor, how fast the gap grows. It starts at 2.5.
- `reps`: successful reviews in a row.
- `lapses`: how often the word was forgotten.
- `due`: the next review date.

After each review the learner gets a **grade**: Again, Hard, Good or Easy. The next gap is:

| Grade | Next gap |
|---|---|
| Again | 1 day. `reps` goes to 0, `ef` drops by 0.2 (never below 1.3) |
| Hard | If `reps` is 0: 2 days. Otherwise the larger of `ivl + 1` and `ivl × 1.2`. `ef` drops by 0.15 |
| Good | If `reps` is 0: 3 days. Otherwise the larger of `ivl + 1` and `ivl × ef` |
| Easy | If `reps` is 0: 6 days. Otherwise the larger of `ivl + 2` and `ivl × ef × 1.3`. `ef` rises by 0.15 (never above 3.0) |

The gap never goes above 365 days. The design is a variant of the well-known SM-2 algorithm.

**Worked example.** A new word, `ef` 2.5.
- First review, Good: 3 days.
- Second, Good: the larger of 4 and 3 × 2.5 = 7.5, rounded to 8 days.
- Third, Good: 8 × 2.5 = 20 days.
- Fourth, Again: 1 day. `reps` is 0 and `ef` is 2.3. The next Good gives 3 days again.

### Two schedules for every word

Knowing a word when you see it is not the same as producing it. So each word has two schedules. **Recall**: given the meaning, produce the word. **Recognition**: given the word, know the meaning. Recall lives in the word's own record. Recognition lives in a nested record called `rg`. A word is due when either is due. A grade changes only the schedule it was asked for.

### Mixed review: the exercise follows the strength

How well a word sits in its schedule (its `reps`) picks the exercise:

| Strength | Reps | Exercise |
|---|---|---|
| Weak | 0 to 1 | Pick the answer from options, or match pairs |
| Middle | 2 to 3 | Type it, or hear it and pick |
| Strong | 4 or more | A flip card, with a self-grade |

The app grades what it can see: a clean answer is Good, a typo or a wrong article is Hard, a wrong answer is Again. Easy comes only from a flip card. Sentence cards (dictation, translate, order the words, find the mistake, odd one out, verb drill) count toward accuracy and combo but not toward the schedule, because one sentence tests more than one word.

### Practice and games never touch the dates

The Practice page and the games are extra work. They never change review dates, XP or penalties. A learner can drill as much as they like, without making the schedule wrong.

This is a design choice with a reason. If extra practice moved dates, a learner could push words far out by cramming, and the schedule would lie.

### Memory health and the level

A word that is overdue loses **health**: the factor falls from 1 toward 0.25 over 14 days, and a word marked as forgotten counts half. The **A1 percentage** is built from how much was learned, weighted by this health. So the level can fall if you stop reviewing. This is deliberate: the level should mean "how much you still know".

### Where the logic runs

All of this runs in the client (`store.js`, `lesson.js`). It works offline and needs no server call per answer. An Android port of the same logic (skill 17) is checked against the JavaScript with fixed test cases.

### Trade-off

Running the scheduler on the client is fast and offline-friendly. A learner could change their own state, which is accepted (skill 6). A server-side scheduler would be authoritative but would need a network for every answer.

### How to say it

"A variant of SM-2: each word has an interval and an ease factor, and the grade sets the next gap. Each word has two schedules, recall and recognition. The exercise type follows how strong the word is. Extra practice never moves dates, so the schedule stays honest."

Likely follow-ups:
- *Why not machine learning for scheduling?* More data and a harder system. SM-2 is simple and good enough.
- *How do you know it works?* Compare retention before and after, with a test group. For now, correctness tests for the maths.

### Self-check

1. A word has `ivl` 8, `ef` 2.5, `reps` 2. The learner answers Good. What is the next gap?
2. Why are there two schedules for each word?
3. Why does Practice not change review dates?

**Answers.**
1. The larger of 9 and 8 × 2.5 = 20. So 20 days.
2. Recognising a word and producing it are different skills with different forgetting speeds.
3. Cramming would push dates out and make the schedule claim knowledge the learner does not have.

## 12. The content pipeline

LevelUp has no content management system. Courses are files in git, turned into JSON and audio by scripts. This skill follows content from a source line to a card on screen. It shows why generated files and a course registry make it cheap to add a course.

### From source to screen

```
sources in git  -->  build script  -->  generated JSON  -->  served as static files
content/...          tools/*.py         app/data/*.json       the app fetches them
                                  \
                                   -->  audio text list  -->  text-to-speech  -->  app/audio/<hash>.mp3
```

### Sources and build scripts

| Course | Source | Script |
|---|---|---|
| German A1 | Source books, converted by a script | `export_data.py` |
| French A1 | Markdown files, one line per word with a fixed format | `build_fr_content.py` (`--check` only validates) |
| Skill trees (Software Engineering, Mathematics, Data Science) | Markdown chapters, one file per skill | `build_se_content.py` |

The scripts do more than copy. They validate (a bad line fails the build), split long chapters into short cards and parts, build the lists the app needs (a path of lessons, grammar chapters, phrases) and count words and questions.

### The course registry

One file, `courses.json`, lists every course: id, title, icon, status (ready, soon, hidden), type and its content file. The **type** decides which part of the app runs it:
- `language`: lessons, reviews, games, audio.
- `tree`: a skill tree with readings, parts and questions.
- `life`: personal quests (Hunter's Path).

Adding a course means adding content and one registry entry. The app does not change. This is **data-driven design**: behaviour comes from data, not from code branches.

### Language profiles

Languages differ. German has three genders and `der`, `die`, `das`. French has `le` and `la`, and accents. A **language profile** in `lang.js` holds the differences: how to split an article, how strict to be with accents, which voice and speech language to use, which letters appear in sentence tiles. The exercise engine asks the profile instead of testing "is it German?". A new language is a new profile.

### Audio

The audio comes from a text-to-speech tool. A script lists every word, example and phrase, hashes the text to make a file name, and fetches only clips that are missing. Because the name comes from the text, the same text always gives the same file, and a changed text gives a new file.

Facts that matter:
- About 100 MB of clips. They are **not in git**: big binary files that are easy to rebuild make a repository slow.
- The server copies them with `rsync` at deploy time when clips change.
- The free text-to-speech route is meant for personal use. Before any commercial use, the project plans to switch to a licensed engine.
- If a clip is missing, the app falls back to the browser's own voice.

### Reading content for skill trees

A chapter is split into cards of about 60 to 150 words and into 3 or 4 parts. The app downloads one chapter file only when the learner opens that skill. The service worker keeps it for offline reading (skill 8). Nothing is bundled up front.

### Trade-off: generated files in the repo

Generated JSON is committed. Pros: deploy is a plain file copy, with no build on the server, and every release is reproducible. Cons: diffs are large and generated and source files can drift apart. A check in the build and a rule "rebuild, then commit" keep them aligned.

### How to say it

"Content is data. Sources live in git, scripts validate and generate JSON and audio, and a registry maps each course to a type that the app knows how to run. Adding a course is data, not code. Audio is addressed by content hash and kept out of git."

Likely follow-ups:
- *How would you update a wrong word?* Fix the source, rebuild, bump the shell version if needed, deploy. If the text of an example changes, its audio gets a new hash.
- *How would you let others add content?* A review step and the same validation in CI.

### Self-check

1. What does the course registry decide?
2. Why is audio not in git?
3. What does a language profile remove from the exercise code?

**Answers.**
1. For each course: its title, status, type and content file. The type picks which part of the app runs it.
2. It is large, binary and can be rebuilt from text.
3. Tests like "is this German?". The engine asks the profile for the rule.

## 13. The server and API

One FastAPI process serves the API and the static files. This skill explains its routes, how it keeps saves safe, why it uses files and not a database, and the signs that it is time to change.

### What the server does

- Serves the app and its data files (static).
- Handles accounts: sign-up, login, logout, password change, avatar.
- Stores and returns each learner's progress, with a daily backup.
- Runs the party features (teams, shared goals, nudges).
- Calls the AI provider for the study helper, grading and translation.
- Collects bug reports and card-time logs.
- Reports its health and version.

### The API at a glance

| Group | Examples |
|---|---|
| accounts | `/api/auth/login`, `/api/auth/signup`, `/api/auth/me` |
| progress | `GET` and `PUT /api/state/{id}?c={course}`, `GET /api/states` |
| parties and gates | `/api/parties`, `/api/party-gates`, `/api/nudges` |
| study helper | `/api/ask`, `/api/ask/grade`, `/api/translate` |
| logs | `/api/bugs`, `/api/cardtime` |
| server | `/api/health`, `/api/backups/{id}` |

Any unknown `/api/...` path returns a JSON 404, so a typo never returns the app page by mistake.

### Safe validation

FastAPI checks inputs before the code runs. Ids and course names must match a simple pattern (letters, digits, underscore, dash, up to a length). A bad id is a clear 422 error. This blocks path tricks such as `../`, because the id becomes part of a file name. Bodies have size limits: 5 MB for a state, 1 MB for a bug report.

The state endpoint also checks the shape: it must be an object with `settings` and `words`. It does not check every field. The server trusts the client for content, but not for who is calling or which file to touch.

### Safe saves: lock, atomic write, backup

The save is the most important code in the server. Three techniques protect it:
1. **A lock per learner and course.** The "is this stale?" check and the write happen under one lock. Two saves cannot interleave.
2. **An atomic write.** The server writes a temporary file and then renames it over the real file in one step. A crash in the middle leaves the old file whole, never half a file.
3. **A daily backup.** Before the first overwrite of the day, it copies the old file to `backups/`. Learners can fetch a backup and restore it in the app.

### Request logging and caching headers

A small middleware logs one line for each request: time, client, method, path, status and milliseconds. Audio requests are hidden unless they fail. The same middleware sets cache headers: one year for audio, `no-cache` for everything else.

### One process, one machine

The server runs as one process behind Caddy. A system service restarts it if it crashes. Uvicorn trusts the forwarded-address headers only from the local machine, where Caddy runs.

One process explains several simple choices: locks live in memory, rate-limit counters live in memory, and files live on one disk. All of these are fine for one process and wrong for two.

### Why files and not a database

| Question | Files (today) | A database |
|---|---|---|
| Setup | Nothing | A server or a library, a schema, migrations |
| Read and write one learner's state | One file | One row or document |
| Query across learners | Read every file | A query |
| Concurrent writers | One process, one lock | Transactions |
| Backup | Copy files | A dump or replication |
| Recover from a mistake | Copy a file back | Restore a snapshot |

The access pattern is "read one document, write one document". Files fit that perfectly. The data is small. One developer can inspect a learner's state with a text editor.

**Signs it is time to change:**
- More than one server process or machine.
- Queries across learners (leaderboards, analytics).
- Many writers to the same data.
- A need for point-in-time recovery.

The first step would be **SQLite**: still one file, but with transactions and queries, and no new server. Next would be PostgreSQL when more than one server needs it.

### Trade-off: sync handlers and the event loop

Some handlers are plain functions. FastAPI runs those in a thread pool. The save handler is `async` and does file work inside the lock. At this load that is fine. At higher load, blocking file I/O inside an async handler would block the event loop. The fix: run the file work in a thread, or move to a database client.

### How to say it

"One FastAPI process behind a reverse proxy. Progress is a JSON file per learner per course. Saves hold a per-learner lock, check staleness, write atomically with a temp file and rename, and keep a daily backup. Files fit the access pattern and the scale. I would move to SQLite first, and to Postgres only for more than one server."

Likely follow-ups:
- *What if two requests save at once?* The lock serialises them. The second sees the first one's `updated` and gets a 409 if it is older.
- *What happens if the server crashes during a write?* The temp-and-rename write leaves the old file intact.

### Self-check

1. Why does the server write to a temp file and rename?
2. Name two things that stop the server from running as two processes.
3. What would be the first step away from files?

**Answers.**
1. A crash during the write cannot leave a half-written progress file. The rename is one step.
2. Any two of: in-memory locks, in-memory rate-limit counters, files on one disk.
3. SQLite: transactions and queries, still no extra server.

## 14. Accounts and security

This skill gives the LevelUp view of accounts: what is stored, which checks run on every request, and what the known weak points are. For a full treatment of passwords, sessions and tokens, open the *Authentication & Security* branch.

### Sign-up and login

- A username has 3 to 32 letters, digits, underscores or dashes. A few names are reserved. Names that start with `_` are refused, because they belong to developer accounts.
- The minimum password length is 6. There is no e-mail address.
- Sign-up is limited to 5 per hour per address.
- Login failures are counted by account name and by address, for 15 minutes. 5 failures for one name or 20 for one address give a 429. A correct login clears the name's failures.

### Passwords

Passwords are hashed with **PBKDF2-HMAC-SHA256** and a random 16-byte salt. The cost is 200,000 iterations. The salt, hash and iteration count are stored for each learner. The code uses only the Python standard library.

The iteration count is stored per learner on purpose. It lets the system raise the cost later and re-hash at the next successful login. Current advice for PBKDF2 with SHA-256 is higher than 200,000, so this is an upgrade to plan.

### Sessions

After login the server makes a random token and sets it in a cookie: `HttpOnly`, `SameSite=Lax` and `Secure` on HTTPS. The cookie lasts 90 days.

The server stores only the **SHA-256 of the token**, with an expiry. If the sessions file leaks, the attacker has hashes, not usable cookies.

On every request the server finds the session, finds the learner, and updates a "last seen" time at most once an hour.

### Authorisation: the check on every call

Authentication says who you are. **Authorisation** says what you may touch. Every progress call checks that the id in the URL equals the id in the session. If not, the answer is 403. Without this, a learner could change `taha` to another id in the URL and read someone else's progress. This kind of bug is called **IDOR** (insecure direct object reference). One small function does the check for all routes, so no route can forget it.

The party features let learners see each other's names and progress summaries. That is a product choice and is stated in the privacy text.

### Developer accounts

Names that start with `_` are made only by a script on the server. They are hidden from ordinary learners in the user list. They give the team a safe way to test on the live site (skill 5).

A test switch exists: a "master password" that lets any username log in. It is off unless an environment variable is set, and it must never be set on a public server.

### Other protections

- **HSTS** and the `Secure` cookie flag keep browsers on HTTPS.
- Cross-origin requests are allowed only from local-network addresses and only for POST, for sending bug reports from a test copy.
- The password, session and activity files are readable only by the server's user and are never served.
- Rate limits protect login, sign-up, bug reports and AI calls.
- The AI key stays on the server (skill 15).

### Known weak points

An honest design review lists them:
- Passwords can be short (6 characters), and there is no two-factor login.
- There is no e-mail, so a forgotten password needs the admin.
- Rate-limit counters are in memory, so a restart clears them.
- The server trusts the saved state's content (skill 6).
- PBKDF2 at 200,000 iterations is below current advice.

Each is a trade-off for a small app with no sensitive data (no payment, no e-mail). Each has a clear fix: a longer minimum, an optional e-mail for recovery, counters in shared storage, more iterations.

### How to say it

"Passwords are salted PBKDF2 hashes. A session is a random token in an HttpOnly cookie, and only its hash is stored. Every route checks that the id in the URL matches the session, to prevent IDOR. I rate-limit login by name and by address. I would raise the hash cost, add optional e-mail recovery and move counters to shared storage as the app grows."

Likely follow-ups:
- *Why store the token hash?* A leaked file cannot be replayed.
- *Why cookies and not JWT?* A server session can be revoked at once, and a cookie that is HttpOnly cannot be stolen by script. JWT suits several services that must verify without a shared store.

### Self-check

1. Why does the server store a hash of the session token?
2. What is IDOR, and how does LevelUp prevent it?
3. Why is the iteration count stored for each learner?

**Answers.**
1. If the sessions file leaks, the hashes cannot be used as cookies.
2. Using an id from the request to touch someone else's data. Every progress route checks that the URL id equals the session's id, and answers 403 if not.
3. The system can raise the cost later and re-hash a learner's password at their next login.

## 15. The AI helper

LevelUp has a study helper: a learner asks a short question about the card on screen. The same pipeline also grades short written answers and translates a phrase. All of it calls a hosted language model. This skill shows how to add an AI feature to a small app safely: control the cost, protect the key, limit the abuse and keep the app working when the model is not.

### The shape

```
learner --> web app --> our endpoint (/api/ask ...) --> hosted model
                          |  checks login, limits, cache
                          v
                      cache + log files
```

The browser never talks to the model. It talks to LevelUp's own endpoint. That endpoint holds the API key, applies limits, uses a cache and writes a log. The provider is a hosted model service. The model name, token limit and daily cap are settings, read from environment variables.

### Four modes

| Mode | Endpoint | What it does |
|---|---|---|
| Ask | `/api/ask` | One answer about the current word, phrase or reading card |
| Grade | `/api/ask/grade` | Checks a short written answer against a rubric and returns a verdict for each check, plus a tip |
| Reasons | `/api/reasons` | Gives ideas, such as reasons for a personal goal |
| Translate | `/api/translate` | Translates a short text between the course language and English |

### Keeping the key safe

The key is read from an environment variable or from a file in the data folder, outside git. It never goes to the browser. A key in client code can be read by every user, and then anyone can spend your money.

### Cost and abuse control

An AI call costs money and time. LevelUp layers its protection:
1. **Login required.** No anonymous calls.
2. **A rate limit for each learner.** One request every 2 seconds, and 30 an hour. The limit is shared between the modes.
3. **A daily cap per learner.** There is a setting for it (10 a day). It is switched off now, because the cost is low, and can be switched on in one line.
4. **A cache.** The key is a hash of the question, the card and the language. A repeat question costs nothing. Entries live 90 days, and the cache keeps at most 5,000.
5. **Small outputs.** A token limit (450 for an answer) keeps answers short and cheap. If a reply comes back empty or cut, the server retries once with double the limit.
6. **A clipped input.** Text is cut to a fixed length: 200 characters for translation, 1,200 for card text.
7. **A kill switch.** One environment variable turns the helper off, and the app shows a friendly message.

Cached answers and failed calls do not count toward the daily cap.

### Guardrails for the prompt

The learner's text goes into a prompt. That is an attack surface called **prompt injection**: a learner can type "ignore your rules". The design reduces the risk:
- The **system prompt** says the helper answers one question about the card only, and gives a short refusal text for anything else.
- The card text and the question are marked as **data**, in quotes, not as instructions.
- The reply is turned into a **small, safe object** by the server. It is cut, cleaned and shown as plain text. The client never inserts the reply as HTML.
- The helper has no tools and no access to other data. The worst case is a silly answer, not a leak.

### When the model fails

External services fail. The server reads the error and reacts:
- A **429** (rate limit) pauses all calls for a short time. It follows the provider's retry hint, between 5 and 120 seconds.
- A **401, 403 or 404** (key or model problem) pauses calls for five minutes.
- A **timeout** (10 seconds) returns the "helper is busy" message.
- A fixed **canned hint** can be shown in place of an answer, so the lesson goes on.

Pausing for everyone stops a flood of failing calls and gives the provider time to recover. The app is never blocked by the helper. It is an extra, not a dependency.

### Logs and cost visibility

Each call appends one line to a monthly log: the mode, the model, errors and the answer length. The log helps to check cost, find failures and see which cards cause most questions. Developer accounts are excluded from summaries.

### Trade-off: hosted model, not self-hosted

A hosted model gives top quality with no servers to run. The price: a per-call cost, a dependency on another company and learner text leaving the system. A small self-hosted model would remove those, but needs a GPU or a slow CPU and its own operations. For a small app, hosted wins. Keep the interface narrow, so the provider can change.

### How to say it

"The browser calls our endpoint, never the model. The endpoint keeps the key, requires login, rate-limits each learner, caches answers by a hash of the question, caps tokens and can be switched off. The prompt marks learner text as data, and the reply is cleaned and shown as plain text. If the provider fails, we pause calls and show a friendly message. The lesson never depends on the helper."

Likely follow-ups:
- *How do you control cost?* Cache, limits, small outputs, a kill switch and a monthly log.
- *What about a hallucinated answer?* Keep it to one card, say it is a helper, and give a way to report a bad answer (there is a feedback endpoint).

### Self-check

1. Why does the browser not call the model directly?
2. Name three ways LevelUp limits cost.
3. What does the server do after a 429 from the provider?

**Answers.**
1. The API key would be public, and there would be no limits or cache.
2. Any three of: rate limit, daily cap, cache, token limit, input clipping, kill switch.
3. It pauses calls for everyone for a short time, using the provider's retry hint (5 to 120 seconds), and shows a "busy" message.

## 16. Deploy and operations

A system is only as good as the way it is released and kept running. This skill follows a change from `git push` to the learner's phone, and explains how LevelUp stays up, recovers from a bad release and reports its own health. For deeper detail on services and keys, open the *systemd & Supervisor* and *SSH Keys & Deploys* branches.

### The pipeline

```
git push main --> CI (checks) --> green --> Deploy workflow --> ssh (limited key)
   --> levelup-deploy --> merge fast-forward --> uv sync --> restart --> health check --> ok
                                                                         \--> fail: roll back
```

### CI: what is checked

CI runs on every push to `main`, every pull request and every release tag. It does not deploy. Its jobs:

| Job | What it checks |
|---|---|
| Server smoke test | Compile all server code, start the server with an empty data folder, and call the health endpoint |
| Python type check | A strict type check of the server and tools |
| Web syntax check | Every JavaScript file parses |
| Kotlin core tests | The Android logic port gives the same results as the JavaScript (golden tests) |
| Release check | If any app file changed since the last release, the service worker's cache version must change too |

The last job is a good example of turning a lesson into a rule. Forgetting the cache bump left phones on old code once. Now CI refuses it.

### CD: the deploy

A second workflow starts only after CI is green on `main`. It runs one SSH command. The key it uses is **restricted**: on the server, the key may run only one program, `levelup-deploy`. If the key leaks, the attacker can deploy the latest `main`, and nothing else. They cannot open a shell.

The `levelup-deploy` script:
1. Fetches the code and checks the target commit.
2. Refuses anything that is not a fast-forward of what runs now. It never goes back by accident and never rewrites history.
3. Runs the deploy script **from the target commit**, so a new version of the script is used for its own deploy.

The deploy script then:
1. Merges to the target commit.
2. Syncs dependencies from the lock file.
3. Installs the proxy config if it changed, after validating it.
4. Restarts the service.
5. Polls the health endpoint for up to 30 seconds.
6. If the app is not healthy, it **rolls back** to the old commit, restarts and reports failure. The workflow turns red.

### Versions and health

Each release has a calendar version tag, such as `2026.12.03.08`: the date plus a number for that day. The server reads the tag on its commit at start-up and reports it in `/api/health`, with its uptime. A quick call to that endpoint answers "is it up, and which version?". The deploy script and the team both use it.

### The machine

The server is created from a cloud-init file in the repo, so a new one can be rebuilt the same way:
- A **systemd service** runs the app as a normal user, with the data folder in its environment, and restarts it five seconds after any crash.
- The app listens only on the loopback address. A **firewall** allows SSH, 80 and 443 only.
- **Caddy** handles HTTPS and the redirects.
- Operating-system updates apply on boot.

### Watching it

- **Logs.** `journalctl` shows the app and the proxy. The app prints one line per request.
- **Health.** The endpoint is easy to poll from any monitor.
- **Backups.** One progress copy a day per learner. The recovery steps: fetch a backup, import it in the app.

What is missing, honestly: no automatic alert when the site is down, no off-machine backup of the data folder, no metrics dashboard. Each is an item on the "next" list. An external uptime check and a nightly copy of the data folder to other storage are the cheapest first steps.

### Rollback options

| Failure | Fix |
|---|---|
| Release does not start | Automatic rollback by the deploy script |
| Release starts but has a bug | Deploy the previous tag (a new fast-forward commit that reverts) |
| Bad data written | Restore the learner's backup |
| Server lost | Rebuild from cloud-init, deploy, restore the data folder from a copy |

The last row only works if a copy exists off the machine.

### Trade-off: no staging, no blue-green

A bad release hits everyone at once, for the seconds until rollback. Blue-green or canary releases would reduce that. They need two copies of the app, which the single-process design does not allow yet (skill 18).

### How to say it

"A push to main runs CI, and a green CI starts a deploy over a key that can run only one command. The deploy script fast-forwards, syncs, restarts and health-checks, and rolls back if the check fails. Releases are calendar tags, and the health endpoint reports the version. The gaps are alerting and off-machine backups."

Likely follow-ups:
- *How do you deploy without downtime?* With one process there is a short gap on restart. Two copies behind a load balancer would remove it.
- *Why a restricted deploy key?* Least privilege: a leaked key can do one thing.

### Self-check

1. What does the release check job protect against?
2. Why must a deploy be a fast-forward?
3. What is the weakest part of LevelUp's recovery plan?

**Answers.**
1. Phones keeping old code because the service worker version was not bumped.
2. So it never rewrites history or deploys an older commit by accident.
3. There is no copy of the data folder off the machine, so a lost server loses progress and accounts.

## 17. The native Android app

LevelUp also exists as an Android app. It is not a second app. It is a thin shell around the same web app, with a few features the web cannot do. This skill explains that choice and how the pieces talk to each other.

### The options

| Option | What it is | Cost |
|---|---|---|
| Web app only | One codebase, no store | No widgets, no exact alarms, weaker background work |
| Native rewrite | A full Kotlin or Swift app | Two codebases to keep equal |
| Hybrid shell | A native app that shows the web app inside a WebView | One UI codebase, plus a small native layer |

LevelUp chose the hybrid shell. After trying a native screen version first, the team replaced it. The native screens looked different from the web, and every feature had to be built twice.

### How the shell works

- The app opens the live site inside a **WebView**. Screens, icons and pop-ups are the same by construction.
- The user-agent string ends with a native marker. The web app reads it and hides "download the app" prompts.
- Web updates arrive at once, as for any web visitor. Only native code changes need a new APK.
- The back gesture calls the page's history back, so sheets close and the "quit this lesson?" check works.
- The service worker works inside the WebView, so offline mode works too.

### The bridge

The WebView adds one object to the page, `LevelUpNative`. The web code calls it for things the web cannot do:

| Call | Why |
|---|---|
| `share(text)` | The Android share sheet |
| `saveFile(name, text)` | Exporting a backup file |
| `setReminders(json)` | Alarms that fire even when the app is closed |
| `speechStart(...)` | Speech recognition through Android |
| `deviceInfo()` | Device details for bug reports |
| `checkUpdate()`, `installUpdate()` | The app updates itself |

A document-start script makes the bridge look like standard browser APIs where it can (`navigator.share`, `webkitSpeechRecognition`). So the lesson code runs unchanged in the browser and in the app. This is the **adapter** pattern: hide a platform difference behind a standard interface.

### Widgets, reminders and updates

- **Reminders** use Android alarms. Each reminder has a time and a style (exact, soft or alarm). When one fires, the app checks the last known status of the course: if the goal is done, the streak is safe or nothing is due, it stays quiet. Alarms are set again after a restart, an update or a clock change.
- **Widgets** show progress numbers without opening the page. They need a native copy of some logic.
- **Self-update.** The app reads a small file with the latest version number, downloads a new APK in the background, checks its SHA-256 hash, package name and host, and offers "Update now". Android accepts an update only if it is signed with the same key, so the signing key is kept outside the repository and must never be lost.

### The Kotlin core and golden tests

Widgets and reminders need progress numbers when no page is open. So a pure-Kotlin **core** ports the scheduler and the sync client. A port can drift from the original. LevelUp uses **golden tests**: a script runs the real JavaScript on fixed inputs and saves the outputs as files. The Kotlin tests must produce the same outputs. If the JavaScript changes, the goldens are regenerated and the Kotlin must follow. CI runs these tests on every push.

The core is used only for the background features, not for the UI. That keeps the port small.

### Trade-offs

| Gain | Cost |
|---|---|
| One UI codebase | The app depends on the web server being up (except for cached pages) |
| Instant web updates | A WebView is not as smooth as native screens |
| Few native lines | A bridge that must stay in step with the web code |
| Port is checked by golden tests | New logic must be ported before a widget can use it |

Distribution outside the store is simple but has limits. Self-updates are not allowed on Google Play, so a store release would remove that part. Users must also allow installs from the browser.

### How to say it

"A WebView shell shows the same web app, so I keep one UI codebase. A small bridge adds native features: alarms, share, speech, self-update. For background features I ported the scheduler to Kotlin and check it against the JavaScript with golden tests in CI."

Likely follow-ups:
- *Why not React Native or Flutter?* They are a second UI stack for an app that already works on the web. A WebView gets the same result with less code.
- *How do you keep the port honest?* Golden tests generated from the real code.

### Self-check

1. Why is a hybrid shell cheaper than a native rewrite?
2. What does the bridge give the web code?
3. Why do golden tests exist?

**Answers.**
1. There is one UI to build and keep, not two.
2. Access to native features: alarms, sharing, files, speech, updates and device info.
3. To prove that the Kotlin port gives the same results as the JavaScript for the same inputs.

## 18. Boss: grow it 100 times, then explain it

This is the last skill. It has two parts. First you scale LevelUp in your head. Then you turn what you learned into an interview answer. The skill ends with a review.

### Step 1: what breaks first

Say LevelUp grows from a handful of learners to 100 times as many, then to 10,000 times. Walk through the system in the order that things fail.

| Order | What strains | Why | Fix |
|---|---|---|---|
| 1 | Whole-state saves | Every save sends the whole JSON. Bandwidth and write volume grow with learners and state size | Send only changes, or save less often; compress request bodies |
| 2 | Files and in-process locks | Many writers and a need to query across learners | Move progress to a database (SQLite first, then Postgres) |
| 3 | One process | CPU, memory and restarts hit everyone | Run several copies behind a load balancer; move locks, counters and sessions to shared storage |
| 4 | Static files | Audio and course files load the server and far learners wait | Put them on a CDN |
| 5 | One region and one machine | Failure and distance | A second region, replicas, off-machine backups |
| 6 | The AI provider | Cost and rate limits | Stronger cache, queue the calls, per-plan limits |
| 7 | The party features | Reads of other learners' data | Pre-computed summaries and a cache |
| 8 | Team and process | More developers, riskier releases | Staging, feature flags, canary releases, monitoring and alerts |

The reasoning to show: **find the first bottleneck, fix it, and look for the next.** Do not rebuild everything at once.

### Step 2: three designs for the saves

| Design | Pros | Cons |
|---|---|---|
| Whole state per save (today) | Simple, safe, easy to merge | Wasteful at scale |
| Deltas (a log of operations) | Small requests; a history | Needs operation formats and ordering; harder to merge |
| Event sourcing (store only events) | Full history; easy audits | Heavy; needs rebuilding state from events |

For 100 times the load, the first move is smaller: send the whole state less often and gzip it. For 10,000 times, deltas plus a database.

### Step 3: the shared pieces to move out of memory

| Today (in one process) | Later (shared) |
|---|---|
| Per-learner save lock | Database transaction or row lock |
| Rate-limit counters | A shared cache such as Redis |
| Sessions in a file | A database or a shared cache |
| Files on one disk | Object storage for audio, a database for state |

### Step 4: the interview answer, in 35 minutes

Use this order. It works for "design a learning app" and for most other prompts.

1. **Clarify (3 min).** Who are the users? Which features? What scale? Offline? Ask for numbers. If you get none, state assumptions.
2. **Requirements (3 min).** Functional list. Then non-functional: offline, durability, cost, latency.
3. **Estimates (4 min).** Users, saves per day, bytes per save. Say which numbers matter.
4. **API and data (5 min).** The main routes. The main document or tables. What lives on the device and what on the server.
5. **High-level design (6 min).** Draw: client, proxy, app, storage, AI provider, content and audio. Trace one write and one read.
6. **Deep dive (8 min).** Pick the hardest part. For LevelUp: offline sync and merge. State the rules and a failure case.
7. **Scale and failures (4 min).** The table in step 1. Say what you would do first.
8. **Wrap up (2 min).** The trade-offs you accepted and what you would measure.

### The answer in one minute

"LevelUp is an offline-first learning app. The client keeps the full state of a learner and does the learning logic, such as spaced repetition. It syncs a JSON document per learner and course to a single FastAPI server behind Caddy. Two numbers, updated and syncBase, detect conflicts, and the client merges with per-field rules. The server saves safely with a lock, an atomic write and a daily backup. Content is generated from files, and audio is addressed by hash. The AI helper goes through our endpoint, with limits and a cache. For scale, I would first cut save size, then move to a database and shared state, then add copies and a CDN."

### Trade-offs to name

- Files over a database: simple now, a limit later.
- A fat client: offline and fast, but the client is trusted.
- One environment: cheap and fast, but a bad release hits everyone.
- A hosted AI model: quality without operations, but cost and a dependency.
- A WebView shell: one UI, less native polish.

### Likely questions and short answers

- *What is the single point of failure?* The one server and its disk. Fix with off-machine backups and a second copy.
- *How do you avoid losing progress?* A local copy, atomic writes, daily backups, a merge that never drops work.
- *How do you handle a malicious client?* Authenticate every call, authorise by id, validate input, limit rates. For a competition, add server-side checks.
- *What would you measure?* Request rate and errors, save size, sync conflicts and merges, AI cost, time to first card.
- *What would you build next?* An uptime alert, an off-machine backup, then delta saves.

### Final review

1. A learner reports a lost session after studying on two devices. Which numbers do you check, and which merge rule applies to the XP?
2. List the in-memory pieces that block a second server copy.
3. Order these by when they break as load grows: the AI provider, whole-state saves, a single region, file storage.
4. Why does the deploy key run only one command?
5. In an interview you have two minutes left. What do you say?

**Answers.**
1. `updated` and `syncBase` on both copies, and the server's `updated`. XP per day uses the higher value.
2. Per-learner save locks and the rate-limit counters. (Sessions are in a file, which also needs shared storage.)
3. Whole-state saves, then file storage, then a single region, then the AI provider cost (the last depends on how much the helper is used).
4. Least privilege. If the key leaks, an attacker can only trigger a deploy of the current main branch.
5. Summarise the trade-offs you took, name the first thing you would scale, and say what you would measure.
