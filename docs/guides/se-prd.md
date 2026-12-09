## How to use this track

This track teaches **product thinking**: how a team agrees what to build, for whom and why, before the expensive work starts. A **PRD** (Product Requirements Document) is the usual place to write that agreement. The track is for engineers and product managers (PMs).

The running example is **Echo**: a team plans a product for meeting transcripts. Echo runs on hardware that the operator controls. Audio goes in. A transcript with speaker labels and meeting notes come out. No recording goes to an outside service.

### The 19 skills

| Level | Skills | After it you can |
|---|---|---|
| Junior | What a PRD is, anatomy, problem and users, requirements, acceptance tests | Read a PRD well and write testable lines |
| Mid | Discovery, scoping, prioritisation, success metrics, PRD types, design docs, estimate and plan | Own one feature from problem to plan |
| Senior | AI requirements, build and ship, stakeholders | Handle risk, release and disagreement |
| Lead | Product strategy, lead others, career proof | Choose which problems matter |
| Final | Capstone | Repair a weak PRD and write your own |

### How to study

Start at the top of the tree. A skill opens when the skills before it are done. Each skill is a few short parts of reading, then practice questions.

Pick one small feature from your own work. After each skill, write the part of its PRD that the skill covers. At the end you have a PRD that you can show to a colleague.

### Templates and checklist

Three skills hold something to copy into your work. The **feature PRD template** is in PRD anatomy. The **AI requirements template** is in AI requirements. The **quality checklist** is in the Capstone.

### How this links to engineering branches

Product decisions drive engineering architecture across the other Software Engineering branches:

- **Design docs** & **Scoping** connect directly to **LevelUp Design** and **System Design** when turning requirements into components and trade-offs.
- **AI requirements** connects to **AWS ML Engineer** and **JWT for AI Services** for evaluation sets, model privacy, and service limits.
- **Build and ship** connects to **CI/CD for ML**, **systemd & Supervisor**, and **Authentication & Security** for safe flags, rollouts, and data defaults.

## 1. What a PRD is

This skill covers what a PRD is, why teams write one and who owns it. A wrong shared idea is cheap to fix on paper and expensive to fix after three teams have written code against different assumptions. Learning when not to write a PRD matters just as much as writing one well.

### A written agreement

A **PRD** is a shared, written agreement. It says what a team builds, who it is for, why it matters and how the team will know that it worked. The team writes it before the expensive work starts.

A PRD is a **decision record**. It is not a specification of how to build. Its job is to make people disagree early, in writing, while a change of direction is still cheap.

A PRD has **no standard format**. A standard exists for requirements engineering: ISO/IEC/IEEE 29148:2018. The PRD itself is a habit of product teams. Each company has its own template, and no template is the official one. Use any template as a start. Do not treat it as a form that you must fill.

The PRD sits in the middle of the work: idea or problem, product decision, **PRD**, design and engineering, build, measure, learn. What you learn goes back into the PRD.

### Five jobs of a PRD

| Job | What it means | What goes wrong without it |
|---|---|---|
| Alignment | All people argue from the same text | Five people hold five private ideas |
| Clarity | A vague wish becomes something you can design, build and test | Engineers guess |
| Scope | The text names what is out | The work grows quietly |
| Decisions | Choices and reasons are written down | The team decides the same thing again each month |
| Measurement | Success is defined before launch | Any result can be called a success |

Use the **one-sentence test**. Can the team agree on the problem, the scope and the meaning of success? If not, the PRD is not ready, even if it has many pages.

### When to write one

Write a PRD **after** you understand the problem and **before** you start the expensive building.

| A PRD is worth the cost | A PRD is too much |
|---|---|
| A new product or a large feature | A small bug fix |
| Work for several teams | A small change to the screen |
| A big change to how users work | Dependency upgrades |
| A risky change that is hard to undo | A refactor that users cannot see |
| An AI feature | A small internal change with one clear owner |
| People do not yet agree what to do | The team already agrees and the risk is low |

A PRD that nobody needs has a real cost: the attention of the people who read it.

Match the length to the risk. These bands are a rule of thumb, not a standard.

| Level | Length & typical case | You can leave out |
|---|---|---|
| Light | 1–2 pages · One clear feature, one team, low risk | Risk register, long limits, appendix |
| Standard | 3–8 pages · Large feature or cross-team work | Full traceability, deep technical study |
| High risk | 8+ pages · New product, regulated area, AI or safety risk | Very little; split it if hard to read |

### One owner, many readers

A PRD needs **one owner**. A document with several owners often has none.

| Role | What the role does with the PRD |
|---|---|
| Product manager or owner | Writes it and keeps it true |
| Engineering lead | Plans the technical design from it and challenges limits that do not hold |
| Design lead | Makes user flows from it |
| Business stakeholder | Agrees that the problem is worth solving and agrees what success is |
| Tester | Makes test plans from the acceptance criteria |

As a junior engineer, you are a reader. Reading well is a skill. Ask: "How would I test this?" and "What is not included?"

### A living document

A PRD changes when the evidence changes. There are two ways to fail.

| Failure | What happens |
|---|---|
| Frozen | The team signs it off, reality moves, and people work from chat messages |
| Liquid | Any person changes any line, so there is no agreement to point to |

A good middle way: keep the core stable (problem, users, goals, non-goals, success). Change requirements openly. Write down what changed and why.

### Example: why Echo has a PRD

Echo looks simple: audio goes in and text comes out. But important points can **stay invisible** until they cause harm. How accurate must the transcript be? What happens to a job when the service restarts? Who may read the result? The Echo PRD puts these questions in writing before the build, and names who must decide each one.

### Self-check

1. Name the five jobs of a PRD.
2. Your task is to upgrade a library. No behaviour changes. Do you write a PRD?
3. Three people each "own" a PRD. What is the likely result?
4. Write the problem, the scope and the success measure of your practice feature in three sentences.

**Answers.**
1. Alignment, clarity, scope, decisions and measurement.
2. No. It is routine maintenance. A ticket is enough.
3. Nobody keeps it true. Name one owner.
4. There is no single answer. Check that the problem sentence has no solution in it, and that the success sentence names something you can observe.

## 2. PRD anatomy

This skill covers the parts of a PRD and the documents that sit beside it. The most common failure in product writing is not a missing heading: it is a PRD that swallows the technical design, UX spec, and backlog until nobody can maintain any of them.

### Ten building blocks

Not every PRD needs ten headings. A reader must still find an answer to each question.

| Block | Question it answers |
|---|---|
| Context | Why this, and why now? |
| Problem | What is difficult today? |
| Users | Who has the difficulty? |
| Outcome | What is different for the user afterwards? |
| Scope | What do we build, and what do we not build? |
| Requirements | What must it do? |
| Constraints | Which limits must the solution respect? |
| Success | Which measure tells us that it worked? |
| Risks | What can go wrong, and what do we do then? |
| Decisions | What is still open, and who must answer? |

### Five documents, five questions

| Document | Answers | Typical content |
|---|---|---|
| PRD | What and why | Problem, users, goals, requirements, success measures |
| Technical design | How it is built | Architecture, data model, API contracts |
| UX specification | How it looks and feels | Screens, error states, text on screen |
| Roadmap | When | Order of work, milestones, release dates |
| Backlog | Who does what next | Tickets, estimates, assignments |

The PRD comes first. Engineering writes the technical design from it. Design writes the UX specification from it. A roadmap covers many PRDs.

### The line between what and how

A PRD may state a **constraint**. It should not state a **technical choice**.

| Sentence | Type | Why |
|---|---|---|
| No recording leaves the operator's machine | Constraint | It decides what the product is |
| Use a local Ollama server | Technical choice | Engineering can replace it, and the product stays the same |
| A user can see past jobs after a restart | Requirement | It describes what the user gets |
| Store jobs in PostgreSQL | Technical choice | Another store can do the same job |

Use this test on each line: **"If engineering found a better way tomorrow, would this sentence have to change?"** If yes, it is implementation. Move it to the technical design.

The test protects two things. Engineers keep the freedom to choose. The PRD does not go out of date when the code changes.

### Non-goals

A **non-goal** is something that you decide not to solve. It is not a failure and not a "later, maybe" list. It is a clear border.

The Echo PRD has these non-goals:

- It does not say **who** spoke. Speakers are only "speaker 1", "speaker 2" and so on.
- It is not a hosted service for many customers.
- It does not transcribe during a live call.

Without the first line, a reader could expect names in the transcript. A tester could report it as a bug. A salesperson could promise it. One short line prevents all three.

### Say what you do not know

A strong PRD marks its unknowns. The Echo PRD gives labels to its claims.

| Label | Meaning |
|---|---|
| Verified | Checked with evidence |
| Assumption | Believed, but not checked |
| Open | Not known from the evidence |
| Decision | Waits for a stakeholder |

For example, the users of Echo are marked **open**: nobody has decided if Echo is for one operator, a small team or a product for others. That one answer changes access control, storage and about half of the non-functional requirements. A PRD that invents a user would hide this problem.

### Strong and weak

| A strong PRD | A weak PRD |
|---|---|
| Says what it does not know | Quotes numbers that nobody measured |
| Gives each requirement a test | Says "fast" or "easy to use" with no limit |
| Separates facts from proposals | Calls implementation a requirement |
| Names open decisions and who owes them | Argues for a decision that is already made |

### Template: a feature PRD

Copy this list for a new feature. Delete a section that does not apply. An empty heading is worse than no heading.

| Section | What to write |
|---|---|
| 1. Document information | Owner, status, date, stakeholders, version |
| 2. Problem | What is difficult today, with no solution in it |
| 3. User | Who has the problem, and how you know |
| 4. Context | Why now: what changed |
| 5. Goals | What is different afterwards, for the user and the business |
| 6. Non-goals | What you do not solve, and why |
| 7. Use cases | What users do, from start to end |
| 8. Requirements | Numbered lines. Each states an outcome |
| 9. Acceptance criteria | The test for each requirement |
| 10. Constraints | Technical, business, legal and operating limits |
| 11. Success metrics | What you measure, how, and the value today or "none yet" |
| 12. Risks | What can go wrong, how likely, what you do then |
| 13. Open questions | What nobody knows yet |
| 14. Decisions needed | Who decides what, and by when |
| 15. Dependencies | Other teams, systems, vendors or work |
| 16. Appendix | Research, data and other support |

### Self-check

Put each line in the right document: PRD, technical design, UX specification, roadmap or backlog.

1. The upload button turns grey while a file uploads.
2. A user can upload a meeting recording.
3. The worker reads jobs from a queue, one at a time.
4. Durable job storage ships before access control.
5. Sara writes the database migration this week.
6. Add one non-goal to your practice PRD.

**Answers.**
1. UX specification.
2. PRD.
3. Technical design.
4. Roadmap.
5. Backlog.
6. There is no single answer. A good non-goal is something that a reasonable reader would otherwise expect.

## 3. Problem and users

This skill covers how to state a problem clearly and name the real people who have it. If the problem statement is wrong—or is a solution disguised as a problem—good engineering only delivers the wrong product faster. Strong problem statements separate what users struggle with today from how you might help.

### A problem is not a solution

A **problem statement** describes a difficulty that exists today. It does not name the solution.

| Weak: a solution in disguise | Better: a problem |
|---|---|
| We need a dashboard | Managers cannot see which meetings still have open actions |
| We need a database for jobs | Users lose their job history when the service restarts |
| We need AI summaries | People who missed a meeting must read the full transcript to find the decisions |

The weak version closes the door too early. Perhaps a weekly email solves the manager's problem better than a dashboard.

Ask "**So that what?**" until you reach a human difficulty. "We need an export button." So that what? "So that I can send the notes to people who have no account." That last sentence is the problem.

### Name the user

"Users" is too wide. Name a group that you can find and ask.

| Weak | Better |
|---|---|
| Users | People who take part in confidential meetings and need a written record |
| Businesses | Teams that may not send recordings to a cloud vendor |
| Everyone | The operator who installs and runs the service |

The **user**, the **buyer** and the **operator** can be different people. In a company, one person pays, another installs and a third reads the transcript. Write which of them has the problem.

Echo states its problem like this: teams need meeting transcripts, but they cannot or will not send recordings to a cloud vendor, because of confidentiality, rules or cost. The team has not checked this with users yet, so the Echo PRD marks it as an **assumption**. Treat such a sentence as a guess until evidence confirms it.

### Jobs to be done

**Jobs to be done** is a way to look at why people choose a product. The idea comes from the work of Clayton Christensen. People "hire" a product to make progress in a certain situation. The job has a practical side, an emotional side and a social side.

For a meeting transcript:

| Side | Example |
|---|---|
| Practical | Find what was decided without listening again |
| Emotional | Feel safe that nothing important is lost |
| Social | Be the person who can show who agreed to what |

A job helps you more than a description such as age or job title. Two managers of the same age can have very different jobs.

You can write a job in one line. This pattern is common in product teams:

> When **[situation]**, I want to **[progress]**, so that **[result]**.

Example: "When I miss a meeting, I want to see the decisions and actions, so that I do not block my colleagues."

### Bring evidence

A problem statement is a claim. Say how you know it.

| Evidence | Strength | Limit |
|---|---|---|
| You watched a user do the task | Strong | Few people |
| Usage data | Shows what people do | Does not show why |
| Support tickets | Real pain, in the user's words | Only from people who complain |
| An interview | Shows reasons | People remember badly and want to be polite |
| "I think" or "the boss thinks" | Weak | It is an assumption |

Weak evidence is allowed. Hidden weak evidence is not. Write **"Assumption:"** in front of it, and say how you can check it.

In interviews, ask about the past, not the future. "Tell me about the last meeting where you needed the notes" gives facts. "Would you use automatic notes?" gives a polite yes. The Mid level covers discovery in detail.

### A template

Four short lines are enough for most features.

| Line | Content |
|---|---|
| Who | The group, specific enough to find |
| Difficulty | What happens today |
| Cost | What it costs them: time, money, risk or stress |
| Evidence | How you know, or the label "assumption" |

Do not invent a cost. "Saves 5 hours each week" with no measurement is worse than "time cost not measured yet".

### Self-check

1. Rewrite "We need push notifications" as a problem.
2. "Our users are developers and anyone who codes." What is wrong?
3. Which is better evidence: "Would you pay for this?" or a list of 12 support tickets about the same failure? Why?
4. Write the four template lines for your practice feature.

**Answers.**
1. One good answer: "Learners forget to practise because nothing reminds them when the app is closed." Your answer must name a person and a difficulty, not a technology.
2. The group is too wide. You cannot find or check "anyone". Name one group and its situation.
3. The tickets. They report real events. A question about the future often gets a polite answer.
4. There is no single answer. Check that the evidence line is honest.

## 4. Requirements

This skill covers how to write requirements that engineers, designers, and testers interpret in the exact same way. Unclear requirements are a primary source of wasted sprints: the team builds what it guessed, then rebuilds what was meant. Clear lines stay stable even when the technical design changes.

### What a requirement is

A **requirement** states something that must be true about the product. It describes an outcome, not an implementation.

> **FR-001.** A user can upload a recording and gets a job reference without a wait for the transcription.

This line says nothing about upload libraries, storage or queues. It stays true if all of those change. One person can test it in one minute.

Give each requirement an **ID** such as FR-001. People can then discuss "FR-001" in reviews, tickets and tests. Do not use an old ID again for a new requirement.

### Five rules

| Rule | Check |
|---|---|
| One idea | If the line has "and", it is probably two requirements |
| Observable | If nobody can tell if it is met, it is a wish |
| No solution | Say what must be true, not which tool does it |
| Prioritised | Not everything can be essential |
| Stable | A better implementation must not break the sentence |

Words to remove: **fast, easy, intuitive, robust, user-friendly, as needed, and so on**. Each reader fills them with a different meaning. Replace them with a limit that you can measure, or mark the limit as "to be decided".

| Weak | Better |
|---|---|
| The system should be robust | A failure of the language model does not fail the job: the plain transcript is still delivered |
| Upload should be fast | The job reference arrives within the file transfer time |
| The app handles big files | The upload accepts files up to the agreed size limit (open: limit not decided) |

### Functional and non-functional

A **functional requirement** says what the product does. A **non-functional requirement** says how well it does it, or which limit it keeps.

| Type | Echo example |
|---|---|
| Functional | Produce a transcript with a speaker label for each word |
| Reliability | The queue recovers from a stuck job without a person |
| Performance | A repeatable speed test exists on one named graphics card |
| Security and privacy | No recording leaves the deployment by default |
| Portability | The product detects the memory of the graphics card at run time |

Junior writers often forget the non-functional ones. Users notice them only when they fail. Go through the list for each feature: speed, reliability, security, privacy, accessibility, cost.

### Must, should, may

Some words show how strong a requirement is. Internet standards define them in a document called **RFC 2119**.

| Word | Meaning |
|---|---|
| MUST | An absolute requirement |
| SHOULD | There can be good reasons not to do it, but think carefully first |
| MAY | Truly optional |

Product teams often use **MoSCoW** instead: Must, Should, Could and Won't (this time). The Echo PRD uses it. "Keep job records after a restart" is a Must. "Recover the queue automatically" is a Should.

If every line is a Must, you did not prioritise.

### A sentence pattern

**EARS** (Easy Approach to Requirements Syntax) gives simple sentence shapes. Alistair Mavin and colleagues developed it at Rolls-Royce.

| Pattern | Shape | Echo example |
|---|---|---|
| Always true | The system shall ... | The system shall keep all processing local by default |
| Event | When ..., the system shall ... | When a user uploads a file, the system shall return a job reference |
| State | While ..., the system shall ... | While a job runs, the system shall show its progress |
| Unwanted event | If ..., then the system shall ... | If the language model is not available, then the system shall deliver the plain transcript |
| Optional feature | Where ..., the system shall ... | Where AI clean-up is enabled, the system shall keep the spoken words unchanged |

The **unwanted event** pattern is the most useful. It makes you write what happens when something fails.

### Self-check

1. "The system must be fast and secure." Name two problems.
2. Is "Use Redis for the job queue" a requirement?
3. Which type: "A transcript is deleted after the retention period"?
4. Write one EARS sentence for something that can fail in your practice feature.

**Answers.**
1. It has two ideas in one line, and neither "fast" nor "secure" can be tested.
2. No. It is a technical choice. The requirement can be "A waiting job survives a restart of the service".
3. It is a security and privacy rule. It describes a limit on how the product keeps data. The period must have a value.
4. There is no single answer. It must start with "If" and say what the system does.

## 5. Acceptance tests

This skill covers how to prove that each requirement works before engineering finishes the build. A requirement without a concrete acceptance test leaves everyone arguing about "done" at demo time, when fixes are slowest and stakes are highest. You will learn acceptance criteria, Gherkin, edge-case probing, and INVEST stories.

### Acceptance criteria

**Acceptance criteria** are the observable conditions that settle if a requirement works. Write them **before** the build. If you cannot write them, you do not yet know what you want.

| Requirement | Acceptance criterion |
|---|---|
| Return a job reference on upload | The reply arrives within the file transfer time, with no wait for processing |
| Keep job records after a restart | A job made before a restart can be read afterwards, in the correct state |
| An AI failure does not fail the job | With the language model switched off, the job still completes |
| No data leaves by default | All processing is local; each outside address is set by the operator |

Each criterion describes something that a tester can see from outside.

**Definition of Done** is a different thing. It comes from Scrum. It is one quality bar for **all** work, for example "reviewed, tested and documented". Acceptance criteria belong to **one** item. An item must pass both.

### Given, When, Then

A common way to write a criterion as an example uses three steps. Tools such as Cucumber read this format, which is called **Gherkin**.

| Step | Meaning |
|---|---|
| Given | The starting state |
| When | One event or action |
| Then | The result that you can observe |

```gherkin
Scenario: Job survives a restart
  Given a completed transcription job
  When the service restarts
  Then the user can open the job
  And its status is "completed"
```

Keep the steps free of screen details. "When the user sends a recording" is better than "When the user clicks the blue button". The screen can change, and the behaviour stays.

### Look for the edges

The normal case is easy. Defects live at the edges. For each requirement, ask these questions.

| Question | Upload example |
|---|---|
| Empty? | A file with no sound |
| Too big? | A file above the size limit |
| Wrong type? | A text file with an audio file name |
| Twice? | The same file is sent two times |
| Interrupted? | The network drops at half of the upload |
| Not allowed? | A person without access sends a file |

You do not need to solve all of them. You must **decide** each one: handle it, refuse it, or name it as a known limit. The Echo PRD names a known limit: when people speak at the same time, the transcript and the speaker labels get worse.

### User stories

A **user story** is a small piece of value that a team can build. Teams often write it like this:

> As a **meeting participant**, I want **the list of decisions**, so that **I do not read the whole transcript**.

Ron Jeffries described a story with **three Cs**.

| C | Meaning |
|---|---|
| Card | A short note that stands for the story |
| Conversation | The talk between the people who need it, build it and test it |
| Confirmation | The tests that show that it is done |

The card is not the full requirement. It is a reminder to talk.

Bill Wake gave the **INVEST** check for good stories.

| Letter | The story is |
|---|---|
| I | Independent of other stories |
| N | Negotiable: the details come from discussion |
| V | Valuable to the customer |
| E | Estimable |
| S | Small |
| T | Testable |

Cut stories through all layers. "Build the database tables" has no value for a user alone. "A user can see yesterday's jobs" needs the table, the API and the screen, and it gives value.

### When the result is not exact

AI features can give a different result for the same input. "The summary is good" is not a criterion. You need a set of examples, a measure and a limit. The Senior level covers this.

Sometimes an exact check is possible. Echo plans an optional grammar clean-up. Its requirement: the clean-up must not change the spoken words. The criterion: after you remove punctuation and capital letters, the words before and after are the same. If a passage fails, the system keeps the original.

An instruction to a model is a request, not a guarantee. The check makes it real.

### Self-check

1. "Search works well." Write a testable criterion.
2. What is the difference between acceptance criteria and a Definition of Done?
3. Write a Given, When, Then scenario for: the language model is not available.
4. "Create the API endpoint" fails which INVEST letter most clearly?
5. Write two criteria for your practice feature: one normal case and one edge case.

**Answers.**
1. One good answer: "When a user searches for a word that is in a transcript title, that transcript is in the result list." Add a time limit if speed matters.
2. Acceptance criteria belong to one item. The Definition of Done applies to all work.
3. Given the language model is switched off. When a user sends a recording. Then the job completes and the plain transcript is available.
4. V, valuable. An endpoint alone gives the customer nothing.
5. There is no single answer. A different person must be able to run both without asking you.

## 6. Discovery

This skill covers how to gather evidence about a user problem before spending weeks writing detailed requirements or production code. Good discovery is fast, cheap, and testable; a polished wrong feature costs ten times more to unwind later. You will learn the four product risks, past-event interviews, assumption ranking, and falsifiable tests.

### What discovery is for

**Discovery** is the work that reduces what you do not know. It ends when you can state the problem, the user and the evidence, and when the biggest risks have a first answer.

It is not a long research phase that must finish before any person writes code. A small experiment is also discovery.

Four questions cover most risks.

| Risk | Question |
|---|---|
| Value | Does anyone want this enough to use it? |
| Usability | Can they work out how to use it? |
| Feasibility | Can we build it with our people, time and tools? |
| Viability | Does it work for the business: cost, law, support? |

### Sources of evidence

Start with what you already have. Read support tickets, search logs, usage data and sales notes. Then talk to people about the gaps.

| Method | Good for | Cost |
|---|---|---|
| Read tickets and logs | Real failures | Low |
| Usage data | How often and how many | Low, if it is recorded |
| Interview | Reasons and context | Medium |
| Watch a person work | Things that people do not report | Medium |
| Prototype test | Usability before code | Medium |
| Release to a few users | Real behaviour | High |

Use two methods that can disagree. For example, data shows that few people download a transcript. Interviews can show why: they copy the text from the screen.

### Interviews that give facts

Ask about real past events. Let the person talk. Do not describe your solution first.

| Weak question | Better question |
|---|---|
| Would you like automatic summaries? | What did you do after your last long meeting? |
| Is speed important? | When did you last wait for a transcript? What did you do? |
| Do you worry about privacy? | Which recordings are you not allowed to send out? |

Write down the words that the person uses. Separate **what they said** from **what you think it means**.

A handful of interviews can show you problems that you did not think of. It cannot tell you what share of all users has them. For a share, you need data.

### List your assumptions

An **assumption** is something that must be true for your plan to work, and that you have not checked. Write each one down. Then sort by two things: how bad it is if it is wrong, and how little you know.

| Echo assumption | Risk if wrong · Certainty | Action |
|---|---|---|
| Users cannot use cloud vendors | Product loses its main reason to exist · Guess | Check first |
| One operator uses the system | Access control is missing · Open | Ask the owner |
| Users want summaries | Wasted build effort · Unchecked | Interview |
| Users read on a computer | Small layout issue · Unchecked | Check later |

Work on the line that is both dangerous and unknown.

### The smallest useful test

For each large assumption, name the cheapest test that can show that you are wrong. Say **before the test** which result changes your plan.

> We believe that people who miss meetings need the list of decisions. We are wrong if fewer than half of the people that we ask used or wanted such a list for their last missed meeting.

The number here is a choice of the team. The point is to choose it before you see the answers. After that, people find reasons to like any result.

### Stop

Stop discovery when new interviews repeat what you know and when the next answer would not change the plan. Write the open questions in the PRD with an owner.

### Worked example: Echo discovery log

Suppose the Echo team thinks users want automatic speaker-named action lists. They combine three cheap signals in one week:

1. **Support tickets** from a simple prototype show 11 users asked how to delete or export plain transcripts, while zero asked for AI speaker guesses.
2. **Five past-event interviews** ask people to walk through their last confidential meeting. Four of five pasted the text transcript into a local note file, and two worried about hallucinated quotes.
3. **One clickable mock-up** tests whether an operator can inspect raw quotes next to AI actions. Three of five missed the toggle when it sat below the fold.

Result: the team promotes privacy rules and clickable quote links to Must, and moves automatic action extraction to a guarded trial instead of day-one default.

### Self-check

1. Name the four risks.
2. Why is "Would you use this?" a weak question?
3. You have ten assumptions. Which do you test first?
4. Write one assumption of your practice feature and the result that would show that it is wrong.

**Answers.**
1. Value, usability, feasibility and viability.
2. It asks about an imagined future, and people want to be polite.
3. The one that does the most damage if it is wrong and that you know least about.
4. There is no single answer. The result must be something that you can observe.

## 7. Scoping

This skill covers how to decide what ships in the first version and what stays out on purpose. Scoping is the habit managers notice most, because disciplined cuts decide whether a team ships on time with high quality or stalls in endless polishing. You will learn appetites, real MVPs, vertical slices, and stopping scope creep.

### Scope is a decision

**Scope** is the work that is in. Everything else is out, even if it is a good idea. A scope with no "out" list is not a scope.

Three things pull against each other: **time**, **scope** and **people**. If the date and the team are fixed, only the scope can move. Say this early.

### Appetite

The Shape Up method from Basecamp uses an **appetite**: the time that you want to spend on a problem. It is not an estimate. Basecamp writes it like this: estimates start with a design and end with a number; appetites start with a number and end with a design.

| Estimate | Appetite |
|---|---|
| "How long will this take?" | "How much is this worth to us?" |
| The scope is fixed, the time grows | The time is fixed, the scope shrinks |

Basecamp uses two sizes: a batch of one or two weeks, and a six-week project, each for a small team. Your team can use other sizes. Decide the size before you design.

### The minimum viable product

An **MVP** (minimum viable product) is the smallest thing that lets you learn if the idea works, or that solves the core problem for a first group of users. It is not a bad version of everything.

| Wrong MVP | Better MVP |
|---|---|
| All features, with no quality | One complete path, with good quality |
| Only the database | Upload, transcript and download for one file type |
| A demo that only works on your machine | A real job for one real user |

### Slicing

Cut work in **thin vertical slices**. Each slice goes through all layers and gives something that a user can use.

| Way to slice | Echo example |
|---|---|
| By user | First the operator, later a team |
| By case | First clean audio, later people who speak at the same time |
| By step | First plain transcript, then speaker labels, then summary |
| By quality | First a manual check, later an automatic one |
| By platform | First the web page, later other clients |

Put the **riskiest** slice early. If speaker labels might not work, learn that in week one and not in week six.

### Scope creep

**Scope creep** is growth that nobody decided. It arrives as small, reasonable requests.

Use a simple rule for each new request during the build:

1. Write it down.
2. Ask: does the release fail without it?
3. If yes, name what moves out in exchange.
4. If no, put it in the "later" list.

You do not need to say "no". You can say: "Yes. Which of these two should wait?" The person then sees the price.

### Rabbit holes and no-gos

A Shape Up pitch names **rabbit holes**: details that can eat all the time. It also names **no-gos**: things that are left out on purpose. Both are worth a place in any PRD.

For Echo, naming speakers by their voice is a no-go. Joining two speaker labels by hand could be a rabbit hole: it sounds small, and it needs screens, storage and undo.

### Worked example: cutting Echo to a 4-week appetite

Suppose two engineers and one designer have a strict four-week appetite to prove Echo works inside one privacy-sensitive team.

| Decision | Choice for v1 | Moved to Later (out list) |
|---|---|---|
| Input | Single local audio upload (WAV, MP3) | Live microphone streaming |
| Output | Timestamped transcript with `speaker 1` labels | Voice-print naming or calendar lookup |
| Durability | Embedded store survives service restart | Multi-user accounts and SSO |
| AI step | Optional summary button, off by default | Automatic Jira or email pushing |

This scope keeps one complete vertical path end to end: upload, survive restart, read, copy. Because SSO, live audio, and AI editing are explicitly listed in the **Out** column, stakeholders cannot sneak them in during week three without naming what gets cut.

### Self-check

1. The date and team are fixed. A new requirement arrives. What can change?
2. What is the difference between an estimate and an appetite?
3. "Sprint 1: database. Sprint 2: API. Sprint 3: screens." What is wrong?
4. Write the in list, the out list and one rabbit hole for your practice feature.

**Answers.**
1. The scope. Something else moves out.
2. An estimate predicts the time for a fixed scope. An appetite fixes the time and shapes the scope.
3. The slices are horizontal. No user can use anything until the end, and risks appear late.
4. There is no single answer. The out list should contain things that a reader would otherwise expect.

## 8. Prioritisation

This skill covers structured ways to rank competing features when everything sounds urgent. MoSCoW, RICE, WSJF, and the Kano model turn vague opinion fights into explicit assumptions about reach, delay cost, and effort. Every scoring table is only an aid for discussion—garbage guesses in still mean garbage priorities out.

### MoSCoW

| Group | Meaning |
|---|---|
| Must | The release fails without it |
| Should | Important, and a work-around exists |
| Could | Nice if time remains |
| Won't | Not this time |

It is fast and clear. Its weakness: all people want their item in Must. Test each Must with "Would we really stop the release?"

### RICE

Intercom published **RICE**: Reach, Impact, Confidence and Effort.

> Score = Reach × Impact × Confidence ÷ Effort

| Part | How to fill it |
|---|---|
| Reach | People or events in a fixed period |
| Impact | 3 massive, 2 high, 1 medium, 0.5 low, 0.25 minimal |
| Confidence | 100% high, 80% medium, 50% low |
| Effort | Person-months |

Example with **invented** numbers for Echo, with reach in jobs per quarter:

| Item | R × I × C ÷ Effort | Score |
|---|---|---|
| Keep jobs after restart | 200 × 2 × 0.8 ÷ 2 | 160 |
| Recover a stuck queue | 200 × 1 × 1.0 ÷ 0.5 | 400 |
| Access control | 50 × 3 × 0.5 ÷ 1 | 75 |

The first line is 200 × 2 × 0.8 = 320, and 320 ÷ 2 = 160.

The numbers are guesses. A score of 160 against 150 means nothing. A score of 400 against 75 is worth a talk.

### Cost of delay

Some work loses value if it is late. **Cost of delay** is what you lose for each period that you wait.

The SAFe framework uses **WSJF** (Weighted Shortest Job First): the relative cost of delay divided by the relative job duration.

| Item | Delay ÷ Duration | WSJF |
|---|---|---|
| A | 8 ÷ 2 | 4.0 |
| B | 13 ÷ 8 | 1.6 |

Do A first, although B is worth more for each week. A is done soon, and then B starts.

### Kano

The **Kano model** looks at how a feature changes satisfaction.

| Type | Present vs. missing | Echo example |
|---|---|---|
| Must-be | Expected · Strong anger if missing | A job does not disappear |
| One-dimensional | More is better · Less is worse | Accuracy and processing speed |
| Attractive | Delight · No complaint if missing | Automatic meeting action list |
| Indifferent | No effect either way | Choice of sidebar icon colour |
| Reverse | Annoys users · Happy if missing | Forced AI rewrite of quotes |

The Echo examples are illustrations. Real Kano work asks users two questions for each feature: how do you feel if it is there, and if it is not. Over time, delights become expectations.

### What no score shows

Check these after you score.

| Question | Why |
|---|---|
| Does another item depend on it? | Order can be forced |
| Is it a legal or security duty? | It is not optional |

### Worked example: triage in Echo

Even though **Recover a stuck queue** scores 400 in RICE above **Keep jobs after restart** (160), both may still lose week-one priority to a **legal duty** like local-only network defaults. And if queue recovery depends on persistent job records existing first, durable storage ships before auto-recovery regardless of score. Numbers sort candidate work; dependencies and legal rules override them.
| Does it remove a large unknown? | Early learning is worth much |
| Does it fit the strategy? | A high score can still lead the wrong way |

State the reason for the final order in two or three sentences. A reader should be able to disagree with your reason.

### Self-check

1. Reach 100, impact 2, confidence 50%, effort 4. What is the RICE score?
2. A cost of delay of 20 and a duration of 10, or 9 and 3: which comes first with WSJF?
3. Users do not notice backups, but they are furious when data is lost. Which Kano type?
4. Order three items of your practice feature and write why.

**Answers.**
1. 100 × 2 × 0.5 = 100, and 100 ÷ 4 = 25.
2. The second: 9 ÷ 3 = 3, which is more than 20 ÷ 10 = 2.
3. Must-be.
4. There is no single answer. Your reason must name value, cost or risk.

## 9. Success metrics

This skill covers how to define measurable success before engineering starts writing code. Choosing your success numbers after launch invites cherry-picking whatever metric happened to tick up. You will learn outcome vs. output thinking, baselines, guard rails, error budgets (SLI/SLO/SLA), and honest A/B testing rules.

### Outcome, not output

| Output | Outcome |
|---|---|
| We shipped summaries | People find decisions without reading the transcript |
| We closed 40 tickets | Fewer jobs fail |

Output is what you made. Outcome is what changed. Leaders pay for outcomes.

### A full metric

A metric needs six parts.

| Part | Example |
|---|---|
| Name | Job completion rate |
| Formula | Completed jobs ÷ accepted jobs |
| Source | Service logs |
| Baseline | Not measured yet |
| Target | Decide after four weeks of data |
| Owner and date | The operator, review after the next release |

A **baseline** is the value today. Without it, you cannot say that anything became better. For most measures, the Echo PRD has no baseline yet, so it states no target. That is honest. The first work item is then to measure.

### Leading, lagging and guard rails

| Type | Meaning | Example |
|---|---|---|
| Leading | Moves early | Share of users who open the summary |
| Lagging | Moves late | Users who still use the product after three months |
| Guard rail | Must not become worse | Job failure rate, processing time |

A **guard rail** stops you from winning one number by damaging another. A faster transcript that is less accurate is not a success.

### Service levels

Google's site reliability book gives three terms for non-functional measures.

| Term | Meaning | Example |
|---|---|---|
| SLI | A defined measure of service | Share of jobs that complete |
| SLO | A target for an SLI | 99.5% of jobs complete in a month |
| SLA | A contract with a result if the target is missed | A refund |

An SLO of 99.5% leaves an **error budget** of 0.5%. With 1,000 jobs in a month, 5 may fail. If the budget is used up, the team works on reliability before new features. The numbers here are only examples.

### Experiments

An **A/B test** shows version A to one random group and version B to another, and compares one measure.

| Rule | Why |
|---|---|
| Choose the measure before the test | Prevents picking a winner afterwards |
| Choose the sample size before the test | Small samples show noise |
| Do not stop at the first good day | The result can reverse |
| Check the guard rails | A win can hide a loss |

With few users, an A/B test does not work. Watch users, count simple events or compare before and after, and say that the evidence is weak.

### Bad metrics

| Problem | Example | Better |
|---|---|---|
| Only goes up | Total jobs ever | Jobs per active user per week |
| Easy to game | Tickets closed | Tickets that stay closed |
| Too far away | Company revenue for one button | A measure of the step that the button changes |

### Worked example: Echo error budget and release stop

Before Echo ships v1, engineering sets an SLO: **99.0% of valid audio uploads finish within 2× audio length**, leaving a **1.0% error budget**. Out of 1,000 jobs this month, 10 may fail or stall without halting roadmap features.

In week two, a quiet model update triples queue stalls and causes 14 failed jobs out of 1,000 (1.4%). The error budget is spent. Using pre-agreed guard rails, the team freezes new summary styling and spends week three on **queue recovery** and memory caps instead of arguing ad hoc about whether the launch "feels fine."

### Self-check

1. "We will launch search in June." Is this a success metric?
2. What is a guard rail metric?
3. An SLO is 99% over 2,000 requests. How many may fail?
4. Write one metric with its six parts for your practice feature.

**Answers.**
1. No. It is an output with a date.
2. A measure that must not become worse while you improve another.
3. 1% of 2,000 is 20.
4. There is no single answer. If you have no baseline, write that and say how you get one.

## 10. PRD types

This skill covers the common shapes of product requirement documents and how to pick one that fits your real decision. Instead of asking which template looks official, ask whose agreement you actually need—executives funding bets, engineers handling edge cases, or auditors needing proof—and pick the smallest shape that gets it.

### Seven patterns

These are patterns in common use, not official categories.

| Pattern | When to use & focus | Main danger |
|---|---|---|
| Executive / business | Invest decision · Market, return, strategy | Sales pitch hiding risks |
| Product / feature | Agree what ships · Problem, use cases, scope | Feature list with no problem |
| Engineering | Hard system rules · Limits, edges, states | Design doc in disguise |
| UX / design | Hard interaction · Flows, states, task success | Screen design too early |
| Platform | Teams build on it · Interfaces, limits, SLAs | Text outsiders cannot read |
| AI or ML | Model risk · Eval set, failures, fallbacks | Assuming model certainty |
| Formal / enterprise | Contract or compliance · Traceable sign-off | Ceremony with zero value |

### Hybrids are normal

Most real products ask more than one question. Echo needs three patterns: **product** (what ships), **platform** (limits and recovery) and **AI** (a model step can change words). It uses one document with an AI section. It does not use the formal pattern: it runs on the operator's own hardware, and no contract asks for proof.

### PR/FAQ

Amazon's **working backwards** method starts with a short press release for the finished product, followed by questions and answers.

| Part | Content |
|---|---|
| Heading and subheading | The product, the customer and the benefit |
| Problem | The difficulty, from the customer's side |
| Solution | How it solves the problem and how it differs |
| External questions | What a customer would ask: how it works, price |
| Internal questions | What leaders ask: cost, law, technical risk |

If the press release is not interesting, the product is probably not interesting. The answer to a PR/FAQ can be yes, no or not yet.

Echo example of a heading: "Meeting notes that never leave your own computer."

### The Shape Up pitch

A **pitch** has five parts.

| Part | Content |
|---|---|
| Problem | The reason to do anything |
| Appetite | The time that you want to spend |
| Solution | The main elements, easy to grasp |
| Rabbit holes | Details to avoid |
| No-gos | What is left out on purpose |

It is short and leaves room for the team to design. It suits small teams that control their own scope. It is a poor fit where a contract needs each line to be traced.

### Choose

| Live question | Start with |
|---|---|
| Why should we invest? | PR/FAQ or business case |
| What should we build? | Product PRD |
| How must the system behave? | Engineering or platform PRD |
| How will people use it? | UX or design PRD |
| Can we trust the model? | Add AI requirements |
| Can we prove that we comply? | Formal, traceable requirements |
| What fits in six weeks? | Pitch |

Start with the smallest shape that gets the agreement. Add a section only when a real risk needs it.

### Traceability

In regulated work, each requirement links to its source, its design and its test. This is a **traceability** table.

| Requirement | Source | Test |
|---|---|---|
| No data leaves by default | Customer privacy rule | Network check during a job |

It costs time to maintain. Use it when a person will really ask for proof.

### Worked example: choosing Echo's document shape

If an investor asks whether to fund Echo against cloud note-takers, start with a two-page **PR/FAQ** focused on local privacy and zero vendor lock-in. Once funded, shift to a hybrid **Product + AI PRD** with strict failure fallbacks, then pair it with a lightweight **System Design** or **LevelUp Design** architectural review for queue durability rather than stuffing database schemas into the PRD.

### Self-check

1. A leader asks if the company should enter a new market. Which shape?
2. What are the five parts of a pitch?
3. Why does Echo need an AI section?
4. Write a one-line press release heading for your practice feature.

**Answers.**
1. A PR/FAQ or a business case.
2. Problem, appetite, solution, rabbit holes and no-gos.
3. An optional model step can change the recorded words.
4. There is no single answer. A customer must understand the benefit without knowing your system.

## 11. Design docs

This skill covers the critical bridge from product "what and why" to engineering "how". Senior engineers write design documents that trace straight back to requirement IDs, weigh genuine alternatives side by side, isolate irreversible API or data-model bets, and keep architecture decisions clean and auditable.

### From PRD to design

A **design document** says how the team will meet the requirements. It points back to requirement IDs. It does not repeat the PRD.

| Section | Content |
|---|---|
| Context | The PRD link and the part that this design covers |
| Goals and non-goals | What this design must achieve |
| Design | Main parts, data flow, interfaces |
| Alternatives | Other designs and why you did not choose them |
| Risks | Failure, security, privacy, cost |
| Rollout | How it ships and how you go back |
| Open questions | With owners |

The **alternatives** section shows your judgment. A design with one option looks like a decision that was never examined.

### Requirements drive the design

Take one Echo requirement: job records survive a restart.

| Option | Good | Bad |
|---|---|---|
| One file for each job | Simple, no new service | Hard to search, risk of half-written files |
| Embedded database | Safe writes, easy to query | One machine only |
| Database server | Many machines | One more service to run and back up |

The best choice depends on an open decision: who is Echo for? For one operator, an embedded database is probably enough. For a hosted service, it is not. A good design says this clearly and shows what would change the choice.

### Quality needs shape the architecture

Non-functional requirements often matter more than features.

| Requirement | Design effect |
|---|---|
| No data leaves the machine | Models must run locally |
| Any graphics card | Detect memory and size the work at run time |
| An AI failure does not fail the job | The AI step is separate and optional |
| Recover a stuck job | Time limits and a restart of the worker |

If a requirement changes nothing in the design, ask if it is real. If a design part serves no requirement, ask why it exists.

### Decision records

An **architecture decision record** (ADR) is a short file for one important choice. Michael Nygard described a simple form.

| Field | Content |
|---|---|
| Title | A short name |
| Context | The forces at that time |
| Decision | What you will do |
| Status | Proposed, accepted, replaced |
| Consequences | Good and bad results |

Keep the records with the code. Do not edit an old decision to change history. Write a new one that replaces it.

### Reversible and not reversible

| Kind | Example | How to decide |
|---|---|---|
| Easy to undo | Name of a setting | Decide fast, one person |
| Hard to undo | Data model, public API, vendor | Write it down, get a review |

Spend review time on the choices that are hard to undo.

### Review

Ask reviewers a clear question. "Please check the failure cases in section 4" gets better answers than "thoughts?". Answer each comment: change the text, or say why not.

### Worked example: Echo ADR 001 (Job Store)

See **LevelUp Design** and **Databases** for deeper architecture trade-offs. Here is how one PRD requirement turns into a crisp ADR:

- **Title:** ADR 001 — Embedded SQLite store for local job records
- **Context:** PRD `FR-002` requires job status to survive process restarts while staying single-host by default (open multi-user question).
- **Decision:** Store job records in SQLite with WAL mode rather than per-job JSON files or a separate PostgreSQL server.
- **Status:** Accepted for v1.
- **Consequences:** Zero extra daemon to install for one operator; safe atomic status updates. Moving to multiple worker hosts later requires a database server migration behind the repository interface.

### Self-check

1. Why does a design document list alternatives?
2. Which fields does an ADR have?
3. Which needs more review: a button label or a public API?
4. For one requirement of your feature, write two options with one good and one bad point each.

**Answers.**
1. It shows the trade-offs and lets a reviewer check your reasoning.
2. Title, context, decision, status and consequences.
3. The public API. It is hard to undo.
4. There is no single answer. Say what would make you choose the other option.

## 12. Estimate and plan

This skill covers how to estimate uncertain work honestly and build delivery plans around dependencies and risk. Single-number promises destroy trust the moment an unexpected edge hits; ranges, three-point math, time-boxed spikes, and verifiable milestones let leaders trade scope or time before deadlines slip silently.

### An estimate is a range

An **estimate** is a prediction with uncertainty. One number hides the uncertainty. Give a range and say what widens it.

> Two to four weeks. The wide part is that we do not know if the queue library can restart a stuck worker.

Do not mix three things.

| Word | Meaning |
|---|---|
| Estimate | What you predict |
| Target | What someone wants |
| Commitment | What you promise |

### Three points

A simple method uses an optimistic (O), most likely (M) and pessimistic (P) value.

> Expected = (O + 4 × M + P) ÷ 6

For O = 3, M = 5 and P = 13 days: (3 + 20 + 13) ÷ 6 = 6 days. The result is above the most likely value, because the bad case is far away. The formula does not make weak inputs strong.

### Break the work down

| Step | Question |
|---|---|
| List slices | What can a user use after each one? |
| List hidden work | Tests, data migration, documents, monitoring, review |
| Compare | How long did similar work really take? |
| Mark unknowns | Which item could be five times bigger? |

Past results beat opinions. Keep a note of estimate and real time.

For a large unknown, do a **spike**: a short, time-limited experiment that answers one question. The result is knowledge, not product code.

### Risks

Write each risk as cause and effect.

| Risk | Odds / Impact | Response & owner |
|---|---|---|
| Wrong speaker labels on noisy audio | High / Medium | Test noisy clips in week 1 · ML engineer |
| Silent model update alters output | Medium / High | Pin model version hash · Operator |

You can **avoid** a risk, **reduce** it, **move** it to another party or **accept** it. An accepted risk has a name next to it.

### Dependencies

A **dependency** is something that you need from outside your control: another team, a vendor, a decision.

| Do | Why |
|---|---|
| Name a person for each one | A team name does not answer |
| Ask for a date, not "soon" | You can see a delay |
| Plan what you do if it is late | The project does not stop |

In the Echo plan, the speed test cannot start until a person names the reference graphics card. A one-line decision can block weeks of work.

### Milestones

A **milestone** is a point that you can check. "Backend 80% done" cannot be checked. "A user can upload a file and read the transcript" can.

Report progress with three lines: what works now, what is next, what is at risk. If the date moves, say it as soon as you know it, with the options: cut scope, add time, or accept a risk.

### Worked example: a week-one spike on Echo

Instead of guessing "two weeks" for GPU audio processing, the team schedules a **two-day spike**: benchmark one 60-minute noisy recording on an 8 GB graphics card and inspect worker recovery after `SIGKILL`.

On Wednesday they know exact memory limits and real processing speed. Only then do they turn a blind guess (`2–6 weeks`) into a grounded range (`2.5–3.5 weeks`), naming the graphics-card driver dependency early while scope can still flex.

### Self-check

1. O = 2, M = 4, P = 12. What is the expected value?
2. A manager says: "It must be done by Friday." Is that an estimate?
3. What is a spike?
4. Write two risks for your practice feature with a response and an owner.

**Answers.**
1. (2 + 16 + 12) ÷ 6 = 5.
2. No. It is a target.
3. A short, time-limited experiment to answer one question.
4. There is no single answer. Each risk needs a cause, an effect and a person.

## 13. AI requirements

This skill covers how to write requirements for non-deterministic AI features that can fail silently or hallucinate with total confidence. Instead of vague prompts or hopes for "high quality," you will specify behaviour, evaluation sets, failure modes, thresholds, human fallbacks, and GDPR privacy rules from day one.

### What changes

Normal software: for this input, give that output. A model feature: for inputs like these, give output that is good enough, often enough.

An AI requirement is not complete until it states five things.

| Part | Question |
|---|---|
| Behaviour | What does good output look like? |
| Evaluation | How do you measure it? |
| Failure modes | In which ways does it go wrong? |
| Threshold | What result is good enough? |
| Fallback | What happens if it is not? |

### The evaluation set

An **evaluation set** is a fixed group of example inputs with known good answers or scoring rules. It lets you compare two models or two prompts.

| Rule | Why |
|---|---|
| Use real, typical inputs | Clean examples hide problems |
| Include hard cases on purpose | Noise, accents, people who speak together |
| Score groups separately | A good average can hide a bad group |
| Keep it apart from training and prompt tuning | Otherwise you measure memory |
| Version it | Results stay comparable |

Suppose that the Echo team has no accuracy measure. Then it cannot know if a new model is better. That is why "create a method that gives a number" is a Must requirement.

### Failure modes and thresholds

Name how it fails, not if it fails.

| Failure & harm | Check | Fallback |
|---|---|---|
| Replaced word · Person misquoted | Compare word sequences | Keep original text |
| Invented action · Unrequested work | Link item to transcript line | Mark as unverified |
| Model unavailable · No summary | Time limit check | Deliver plain transcript |

Set a threshold from the **cost of an error**. A wrong colour suggestion is cheap. A wrong name in meeting notes is not. If you have no number yet, write "to be decided", who decides and after which measurement.

### Instruction is not enforcement

A prompt that says "do not change the words" is a request. It does not guarantee anything. If a behaviour matters, write a **check** that can see the violation, and decide before the release what happens when it fires.

### Data, privacy and law

Under the GDPR, Article 25 requires **data protection by design and by default**. In short: build protection in from the start, and by default process only the personal data that is needed for each purpose. This covers the amount, the use, the storage period and who can see it.

For a meeting product, write requirements for these.

| Topic | Question |
|---|---|
| Consent | Do people know that the meeting is recorded? |
| Retention | When is audio deleted? |
| Access | Who can read a transcript? |
| Location | Where is data processed? |
| Training | Is user data used to improve a model? |

The law also depends on the country and the use. Ask a legal specialist. Do not guess in a PRD.

### A risk frame

The US institute NIST publishes an **AI Risk Management Framework** with four functions.

| Function | Meaning |
|---|---|
| Govern | Set the rules and who is responsible |
| Map | Understand the context and the risks |
| Measure | Assess and monitor the risks |
| Manage | Act on them |

It is not a checklist. Use it to find questions that you forgot.

### Cost, speed and operation

Add requirements for time per request, cost per request, model version, monitoring and a switch that turns the feature off. A model that is updated without notice can change your product's behaviour.

### Template: AI requirements

Add this to the feature PRD when a model is part of the feature.

| Section | What to write |
|---|---|
| 1. Problem and outcome | What changes for the user |
| 2. Model task | What the model is asked to do |
| 3. Inputs and outputs | Data in, data out, formats |
| 4. Expected behaviour | What good output looks like |
| 5. Failure modes | How it goes wrong |
| 6. Safety and privacy | Data handling, storage time, consent |
| 7. Evaluation set | The examples that you score against |
| 8. Quality measures | Measure and threshold, or "to be decided" |
| 9. Time and cost | For each use |
| 10. Human fallback | What a person can do |
| 11. Versions | Model version and a record of changes |
| 12. Monitoring | What you watch after release |
| 13. Acceptance | The test that settles it |
| 14. Rollback | How you turn it off safely |

### A worked AI requirement

> **AI-001.** The grammar clean-up improves punctuation and sentence structure. It does not change the words of the speaker.

| Part | Content |
|---|---|
| Acceptance | Without punctuation and capital letters, the words before and after are the same |
| Failure mode | The model puts a similar word in place of the spoken one |
| Fallback | A passage that fails keeps the original. The feature stays off until the check exists |

"Improve the grammar" looks complete. Without the check, the model can change what a person said, and nobody sees it. Pair these AI requirements with **AWS ML Engineer** for model deployment limits and **JWT for AI Services** for scoped endpoint access.

### Self-check

1. "The summaries must be high quality." What is missing?
2. Why do you score groups separately?
3. What is the difference between an instruction and a check?
4. Choose one AI idea. Write its failure mode, check and fallback.

**Answers.**
1. The measure, the evaluation set, the threshold, the failure modes and the fallback.
2. A good average can hide very bad results for one group.
3. An instruction asks the model. A check detects when the model did not obey.
4. There is no single answer. The fallback must work without the model.

## 14. Build and ship

This skill covers keeping requirements true while engineering builds, releases, and operates the feature in production. A PRD that gathers dust after sign-off fails the moment reality pushes back; feature flags, staged rollouts, rollback-safe data changes, and blameless reviews keep shipping safe and honest.

### Keep the document true

During the build, people learn things. Update the PRD when a requirement changes. Keep a short change log.

| When & by | Change | Reason |
|---|---|---|
| Week 3 · Product owner | Maximum file size lowered | Memory limit on small GPUs |

This is **change control** in its lightest form. In regulated work it is stricter, with sign-off for each change.

### Work with the team

| Habit | Result |
|---|---|
| Review acceptance criteria before the work starts | Fewer surprises at the end |
| Show working software often | Wrong ideas appear early |
| Answer questions in the document, not only in chat | The next person finds the answer |
| Test the failure cases, not only the normal path | Fewer incidents |

### Feature flags

A **feature flag** (or toggle) changes behaviour without a new release of code. Pete Hodgson's article on Martin Fowler's site names four kinds.

| Kind | Use | Life |
|---|---|---|
| Release | Ship unfinished code that is switched off | Short |
| Experiment | A/B tests | As long as the test |
| Ops | Control behaviour in production, such as a kill switch | Mostly short |
| Permission | Give a feature to some users | Can be years |

Each flag adds a path that you must test. Remove it when its job is done.

In the Echo plan, the AI clean-up is off unless the operator turns it on. That is a safe default for a risky feature.

### Rollout in steps

| Step | Who gets it | Look for |
|---|---|---|
| Internal | Your team | Obvious failures |
| Small group | A few friendly users | Real use, real data |
| Wider | A larger share | Load and support requests |
| All | Every user | The success metrics |

Before each step, write what must be true to continue and what makes you stop.

### Rollback

A **rollback** returns to the old state. Plan it before the release.

| Question | Why |
|---|---|
| Can the old code read the new data? | Data changes often block a return |
| Who may decide to roll back? | No time for a meeting during a failure |
| How long does it take? | It limits the damage |
| Did you try it? | An untested plan is a hope |

### Launch checklist

Acceptance criteria passed. Monitoring shows the success and guard rail measures. Support knows what changes. Users can find help. Known limits are written. A person watches after the release.

### Review after launch

Come back on a set date. Compare the metrics with the targets. Then decide: keep, change or remove.

When something breaks, write a **blameless review**, as Google's site reliability book describes: what happened, the impact, the actions taken, the causes and the follow-up work. Assume that people acted well with the information that they had. If people fear blame, they hide facts, and the problem returns.

### Worked example: Echo rollout and safe rollback

The team gates AI summaries behind an **Ops flag** (`echo.ai_summary.enabled = false` by default). Internal dogfood runs 100% locally for a week; small beta enables it for 10% of workspaces, while **CI/CD for ML** gates check evaluation thresholds and **systemd & Supervisor** monitors restart recovery. Crucially, the schema change adds a nullable `summary_json` column without deleting plain `transcript_text`, so flipping the flag off rolls back user risk in seconds without migrating data backwards.

### Self-check

1. A requirement changed in a chat. What do you do?
2. Which flag kind is a kill switch?
3. Why is a data change a rollback risk?
4. Write the stop condition for the first rollout step of your feature.

**Answers.**
1. Update the PRD and write the change, the reason and who decided.
2. Ops.
3. The old code may not be able to read the new data.
4. There is no single answer. It must be a signal that you can see.

## 15. Stakeholders

This skill covers the people around the product—buyers, legal reviewers, security, support, and peer teams. Most software projects derail not because code was impossible to write, but because quiet disagreements about goals, authority, or risk tolerance surfaced two weeks before launch instead of week one.

### Find the stakeholders

A **stakeholder** is a person who is affected or who can change the result.

| Question | Typical person |
|---|---|
| Who pays? | A manager or customer |
| Who uses it? | End users |
| Who runs it? | Operations |
| Who can stop it? | Security, legal, privacy |
| Who must support it? | Support staff |

Talk to the people who can stop the work **early**. A privacy objection in week one changes a paragraph. In week ten it changes the product.

### One decider for each decision

For each open decision, write one person who decides, who gives advice and who must be told. If two people both think that they decide, nobody does.

| Decision | Decides | Advises & informed |
|---|---|---|
| Is AI clean-up on by default? | Product owner | Advises: ML lead, legal · Informed: Support |

### Run a useful review

| Step | Action |
|---|---|
| Before | Send the document with two or three clear questions |
| Start | Give people time to read, or ask for comments first |
| During | Discuss open points, not typing errors |
| End | Say what is decided and who does what |
| After | Write the decisions into the document the same day |

Silence is not agreement. Ask the quiet person by name.

### Handle disagreement

1. Say the other view back until its owner agrees with your words.
2. Find the real difference: facts, goals or risk taste.
3. For facts, find evidence. For goals, ask the person who owns the goal. For risk, name who accepts it.
4. Decide, write it down and move.

You can disagree and still support a decision. Say your concern clearly once, record it, and then help it succeed. This does not apply if the decision breaks a law or puts people in danger. Then you escalate.

### Say no with a price

| Instead of | Say |
|---|---|
| "No." | "We can do it if we move X to the next release." |
| "That is impossible." | "It needs about this much work and this new risk." |
| "Engineering will not like it." | "It conflicts with the requirement that data stays local." |

Link your "no" to a goal that the other person also holds.

### Tell the news in the right order

When you write to leaders, put the point first.

> We recommend that we delay access control by one release. The risk is low while there is one operator. We need your decision on who Echo is for.

State the recommendation, the reason, the risk and what you need. Details come after.

Escalation is not a failure. Escalate with both sides, the options and your view, and tell the other person that you do it.

### Worked example: handling a launch conflict

A week before beta, a sales lead asks for "shareable public Echo links" to speed demos; security and privacy teams (aligned with **Authentication & Security**) warn this breaks the local confidentiality promise.

Instead of saying "security won't let us," the PM names the trade: *"We have one engineering slot left. Public links violate constraint C-1 and require token revocation plus legal sign-off (3+ weeks), delaying restart durability. Option A: ship private team export this release. Option B: slip launch 3 weeks to scope signed expiring links. Product owner decides by Thursday."* Clear cost, clear decider, zero corridor politics.

### Self-check

1. Name two people who can stop a project, other than the manager.
2. Two people argue about a number. What kind of difference is it, and what settles it?
3. Rewrite "No, we have no time" as an answer with a price.
4. List the stakeholders of your practice feature and the one decider for its biggest question.

**Answers.**
1. For example, security and legal.
2. A difference about facts. Evidence settles it.
3. One good answer: "We can add it if the export format waits until the next release."
4. There is no single answer. There must be exactly one decider.

## 16. Product strategy

This skill covers connecting single feature documents to multi-quarter direction, OKRs, and economics. At lead and staff levels, strong execution on the wrong bet is still a failure—people expect you to decide what *not* to build, make honest build-vs-buy calls, and back ideas with sound payback math.

### Vision, strategy, roadmap

| Level | Question | Echo illustration |
|---|---|---|
| Vision | Which future do we want? | Meeting records with no third party |
| Strategy | How do we get there, and what do we refuse? | Serve teams with strict privacy rules first |
| Roadmap | What comes in which order? | Next: durable storage and measurement. Later, not committed: access control |
| PRD | What exactly is this piece? | Keep jobs after a restart |

These lines are only examples. A real team must choose and agree its own.

A **strategy** is a choice. If it refuses nothing, it is a list of wishes.

### Goals with OKRs

**OKRs** are Objectives and Key Results. The objective says what you want. The key results are measurable proof, often three to five for each objective.

| Part | Illustration |
|---|---|
| Objective | Operators can trust Echo with real meetings |
| Key result 1 | A job made before a restart is readable after it, in every test |
| Key result 2 | An accuracy number exists for a fixed set of recordings |
| Key result 3 | A stuck job recovers with no manual action in every test |

A key result is not a task. "Write the test script" is a task.

### Roadmaps

A roadmap shows order and intent. It is not a promise of dates for work that nobody has studied.

| Horizon | Certainty |
|---|---|
| Now | Defined, with owners |
| Next | Understood, not yet designed |
| Later | A direction only |

Some teams name the three columns current, next and not committed.

### Build, buy or use open source

| Question | If yes |
|---|---|
| Is it the thing that makes you different? | Consider building |
| Is it a common need with good products? | Consider buying |
| Is there a healthy open-source project? | Consider using it and plan the upkeep |
| Do rules forbid an outside service? | Buying a cloud service is out |

Count the full cost: build, run, update, support and the cost to leave.

### The business case

A short business case states the problem, the options (including "do nothing"), the cost, the benefit, the risks and your recommendation.

Example with **invented** numbers: a feature costs 60,000 euros to build. It saves 40,000 euros each year. The **payback** time is 60,000 ÷ 40,000 = 1.5 years. If it also costs 10,000 euros each year to run, the net saving is 30,000, and payback is 2 years.

Show which guess changes the answer most.

### Think in portfolios

A lead balances different kinds of work.

| Kind | Examples |
|---|---|
| New value | Features |
| Keep it running | Reliability, security, upgrades |
| Reduce debt | Remove what slows each change |
| Explore | Spikes and experiments |

If all time goes to features, the other three arrive later as emergencies.

### Worked example: Echo build-vs-buy decision

Echo needs speech-to-text, meeting summaries, and team billing later. Using strategic choice rules, the lead compares them side by side:

- **Speech-to-text & local diarisation:** Core privacy promise (what differentiates Echo) -> **Adopt open-source runtime locally**, own the wrapper and regression benchmark.
- **Enterprise billing & invoicing:** Non-differentiating commodity with tax rules -> **Buy** when multi-team tier launches; keep v1 out.
- **Live mobile streaming:** Outside current strategy ("privacy-first teams on controlled hardware first") -> **Refuse on purpose** so reliability and accuracy get finished.

### Self-check

1. What makes a strategy different from a wish list?
2. "Ship the new screen" is offered as a key result. What is wrong?
3. A build costs 90,000 euros and saves 45,000 each year, with 15,000 each year to run. What is the payback time?
4. Write one objective and two key results for your practice feature.

**Answers.**
1. It says what you will not do.
2. It is a task. A key result measures a change.
3. The net saving is 30,000 each year, so 90,000 ÷ 30,000 = 3 years.
4. There is no single answer. Each key result must be measurable.

## 17. Lead others

This skill covers multiplying your product judgment across an engineering or product team. At lead level, your output is measured less by the pages you write yourself and more by the clarity of documents your teammates write—through focused review order, teaching feedback, light processes, and well-scoped delegation.

### Review other people's PRDs

Review the thinking first and the words last.

| Order | Question |
|---|---|
| 1 | Is the problem real and clear? |
| 2 | Is the user named, with evidence? |
| 3 | Is the scope clear, with non-goals? |
| 4 | Can each requirement be tested? |
| 5 | Are risks and open decisions visible? |
| 6 | Is the text easy to read? |

If question 1 fails, do not comment on commas.

### Give feedback that teaches

| Weak comment | Useful comment |
|---|---|
| Unclear | I read "fast" as under one second. A colleague could read one minute. Which do you mean? |
| Wrong | What happens if the file is empty? |
| Rewrite this | The problem sentence names a solution. What difficulty is behind it? |

Mark each comment as **blocking** or **suggestion**. Say what is good, so that the writer keeps it. Do not rewrite their document. If you do, they learn that you will.

### Make a light process

| Item | Purpose |
|---|---|
| One short template | A common start |
| A size rule | Small work needs no PRD |
| A named reviewer | Reviews do not wait |
| A time limit for review | Work moves |
| A place to find old documents | Decisions are not repeated |

Check the process after some projects. Remove each step that never changed a decision.

### Delegate

Give a person a problem, not a list of steps. Agree on the result, the limits, when you talk again and what they must ask about.

| Level of trust | You say |
|---|---|
| New | Propose, and we decide together |
| Growing | Decide, and tell me before you act |
| Strong | Decide and act, and tell me after |

Raise the level for each kind of work separately.

### Leadership without a title

You can lead before you have the job.

- Write the document that nobody wants to write.
- Make an unclear decision visible and ask who owns it.
- Help a colleague turn a vague ticket into testable criteria.
- Follow up after the launch and report the result.

Will Larson describes four shapes of the staff engineer role.

| Shape | Focus |
|---|---|
| Tech lead | Guides one team or a few teams |
| Architect | Owns direction in an important area |
| Solver | Goes deep into hard problems |
| Right hand | Extends the reach of a senior leader |

The names differ between companies. Ask what your company expects.

### Common traps

| Trap | Result |
|---|---|
| You write all hard documents | Nobody else learns |
| You approve everything fast | Problems arrive in the build |
| You require perfect text | People stop asking you |
| You decide in private chats | The team cannot follow your reasons |

### Worked example: teaching review feedback

A junior engineer submits a PRD saying *"Make Echo search faster with Elasticsearch."* Instead of rewriting their draft, the lead leaves two targeted notes in review order:

- **`[Blocking · Problem]`** *"Which user workflow stalls on slow search today, and how slow is it? Without a baseline or user cost, we might optimize something nobody runs often."*
- **`[Suggestion · Implementation]`** *"Move Elasticsearch to Open Questions or the design options list; keep the PRD requirement as 'Finding a meeting by keyword returns matches within 500 ms for 10,000 transcripts.'"*

The junior learns problem-first framing and owns the rewrite in 20 minutes.

### Self-check

1. In which order do you review a PRD?
2. Rewrite "this is vague" as a useful comment.
3. Why do you not rewrite a junior's document?
4. Name one leadership action that you can take this week without a new title.

**Answers.**
1. Problem, user, scope, requirements, risks and decisions, then the text.
2. One good answer: "Which user does this line serve, and how would a tester know that it works?"
3. The writer learns less and depends on you.
4. There is no single answer. Choose an action with a visible result.

## 18. Career proof

This skill covers translating everyday product and engineering work into clear evidence of your operating level. No certificate hands out senior or staff pay—salary follows real scope, demonstrable outcomes, market data, and company context. You will learn level expectations, impact logs, portfolios, interviews, and pay talks.

### What changes by level

Titles and rules differ between companies. This table is a general guide, not a standard.

| Level | Typical scope | What people trust you to do |
|---|---|---|
| Junior | A task | Finish it with some help |
| Mid | A feature | Own it from requirements to release |
| Senior | A system or a large project | Handle unclear problems and raise others |
| Lead or staff | Several teams or an area | Choose which problems matter |

The change is not more pages or more code. It is more unclear problems and more people who depend on your judgment. Most companies give a promotion after you already work at the next level.

### Keep an impact record

Write a short note each week or each month. Memory is weak at review time.

| Field | Content |
|---|---|
| Situation | The problem and why it mattered |
| Your action | What **you** decided and did |
| Result | The change, with a number if you have one |
| Evidence | Link to a document, metric or thank-you |

Weak: "Worked on the transcription service."

Better: "Found that job history was lost at each restart. Wrote the requirement and two design options, and led the change. A job now survives a restart in each test."

This example is invented. Use only facts that you can defend. Do not publish private company data.

### A portfolio

Show your thinking on a project that you may share.

- One PRD with problem, evidence, non-goals and metrics.
- One design document with alternatives.
- One short review after launch: what you got wrong and what you changed.

### Interviews

Product and system interviews often start with a vague task: "Design a meeting transcript product."

| Step | Say or ask |
|---|---|
| 1 | Who is the user, and what is the problem? |
| 2 | Which limits exist: privacy, scale, budget? |
| 3 | What is in the first version, and what is out? |
| 4 | Main requirements, including failures |
| 5 | A design with one trade-off |
| 6 | How you measure success and what could go wrong |

For experience questions, use the four fields of your impact record. Include one failure and what you changed after it.

### Pay talks

| Step | Action |
|---|---|
| Research | Collect pay data for your role, level, country and company type from several current sources |
| Compare | Separate base pay, bonus, shares and benefits |
| Show proof | Bring the scope and results from your record |
| Ask | Name a number or range and the reason, then wait |
| Plan | Know what you do if the answer is no |

This lesson gives no pay numbers. They change, and they differ much between countries. For a salary goal, check which employers, countries and levels really pay it, and then read what they require. In many places it needs senior scope and strong skill in engineering or product, not documents alone.

Tax and living costs also matter. A higher number in another city can mean less money for you.

### A one-year plan

| Months | Aim |
|---|---|
| 1 to 3 | Own the requirements of one feature and measure its result |
| 4 to 6 | Lead a project with a design document and a rollout plan |
| 7 to 9 | Own a decision across two teams and review others' documents |
| 10 to 12 | Collect the proof, compare the market, ask for the level or apply |

### Self-check

1. What changes most from mid to senior?
2. Rewrite "I helped with the release" with the four fields.
3. Why collect pay data from several sources?
4. Write your first impact note today.

**Answers.**
1. The problems are less clear, and more people depend on your judgment.
2. There is no single answer. It must name your own action and a result.
3. One source can be old, narrow or wrong.
4. There is no single answer. Use real facts only.

## 19. Capstone

This capstone puts every product thinking habit to work at once. First you audit and repair a broken PRD—spotting disguised design choices, hidden assumptions, missing non-goals, and privacy hazards—then you write your own compact, testable feature PRD and stress-test it on a cold reader.

### A weak PRD

Read this document. Find as many problems as you can before you read on.

> **Smart Share.** Everybody wants to share transcripts, so we will build a sharing feature with a React popup and a new PostgreSQL table. It should be fast, secure and intuitive. Users can share with anyone by link. It will increase engagement by 40%. Everything is a must. AI will pick the best parts to share. Launch is Friday. Owner: the team.

### Review it

| Problem | Why it hurts |
|---|---|
| No problem statement | "Everybody wants" is not evidence |
| No named user | Nobody can be asked |
| Names React and PostgreSQL | These are design choices |
| "Fast, secure, intuitive" | Cannot be tested |
| Share with anyone by link | A large privacy risk with no rule |
| 40% with no baseline | An invented number |
| Everything is a must | No priority |
| AI picks parts | No evaluation, failure mode or fallback |
| No non-goals | The scope can grow without limit |
| A date with no estimate | A target, not a plan |
| Owner is "the team" | Nobody owns it |

The link line is the most serious. The main promise of Echo is that recordings stay private. A public link works against the main promise of the product.

### Repair it

> **Problem (assumption, to check).** People who attend a meeting cannot give the decisions to a colleague who has no access, without copying text by hand.
>
> **User.** A meeting participant who sends notes to colleagues inside the same company.
>
> **Non-goals.** No public links. No choice of parts by AI in this release.
>
> **REQ-1 (Must).** A user can export the decisions and actions of one meeting as one file.
> Accept: the file contains each listed decision and action, and no transcript text.
>
> **REQ-2 (Must).** If a meeting has no decisions or actions, the system says so and makes no file.
>
> **Success.** Share of completed meetings with an export. Baseline: none. Target: decide after four weeks.
>
> **Open.** Who may export? Owner: product owner.

It is shorter, and it is better. The export idea is only an example.

### Your final project

Write a PRD for your practice feature. Keep it between two and five pages.

| Part | Skill |
|---|---|
| Problem, user, evidence | 3 and 6 |
| Scope and non-goals | 7 |
| Requirements and priority | 4 and 8 |
| Acceptance criteria | 5 |
| Metrics and guard rails | 9 |
| Design options | 11 |
| Risks, estimate, rollout | 12 and 14 |
| Decisions and owners | 15 |

### Check it

Give it to a person who was not part of the work. Ask them to answer without your help.

1. What problem does it solve, and for whom?
2. What is not included?
3. How would you test the first requirement?
4. What happens when it fails?
5. How do we know that it worked?

Each wrong or slow answer shows you where to improve the document.

### The quality checklist

Use these questions before a PRD is approved.

| Area | Ask |
|---|---|
| Problem | Is it clear, with no solution in it? Is the user named? |
| Outcome | Is the wanted result clear? Can you measure the goals? |
| Scope | Are non-goals written? Can a reader see what is in and out? |
| Requirements | Can each one be tested? Does each have acceptance criteria? |
| Limits | Are constraints written? Does the text avoid technical choices? |
| Honesty | Are risks named? Are unknowns marked as unknown? |
| People | Does each open decision have an owner? Do the right people agree? |
| Measure | Is success defined and measurable? |
| AI | Is there an evaluation method and a fallback? |

### Self-check

1. Which problem in the weak PRD is the most serious, and why?
2. Why is the repaired document better although it is shorter?
3. Who must be able to answer the five questions?

**Answers.**
1. The public link, because it can expose private meetings. It also works against the main promise of the product.
2. Each line can be checked, and the unknowns are visible.
3. A reader who did not write the document.
