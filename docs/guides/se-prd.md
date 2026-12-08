## How to use this track

This track teaches **product requirements**: how a team agrees what to build, for whom and why, before the expensive work starts. A **PRD** (Product Requirements Document) is the usual place to write that agreement. The track is for engineers and product managers (PMs).

The running example is **Echo**, a meeting-transcription product that runs on hardware that the operator controls. Audio goes in. A transcript with speaker labels and meeting notes come out. No recording goes to an outside service. Echo already works, and its PRD records both what exists and what is missing.

### Junior level

| Skill | You can |
|---|---|
| What a PRD is | Say what it is for, and when not to write one |
| PRD anatomy | Put each fact in the right document |
| Problem and users | State a problem without a solution in it |
| Requirements | Write requirements that a person can test |
| Acceptance tests | Say exactly how to prove that each one works |

The Mid, Senior and Lead levels are planned and not written yet.

### Order

Read **What a PRD is** and then **PRD anatomy**. You can read **Problem and users** and **Requirements** in any order. Finish with **Acceptance tests**.

### How to practise

Pick one small feature from your own work. After each skill, write the part of its PRD that the skill covers. At the end you have a short PRD that you can show to a colleague.

## 1. What a PRD is

This skill covers what a PRD is, why teams write one and who owns it. It matters because a wrong shared idea is cheap to fix on paper and expensive to fix in code.

### A written agreement

A **PRD** is a shared, written agreement. It says what a team builds, who it is for, why it matters and how the team will know that it worked. The team writes it before the expensive work starts.

A PRD is a **decision record**. It is not a specification of how to build. Its job is to make people disagree early, in writing, while a change of direction is still cheap.

A PRD has **no standard format**. Standards exist for requirements engineering: your PRD Playbook cites ISO/IEC/IEEE 29148:2018. The PRD itself is a habit of product teams. Each company has its own template, and no template is the official one. Use any template as a start. Do not treat it as a form that you must fill.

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

A PRD that nobody needs has a real cost: the attention of the people who read it.

Match the length to the risk. These bands are a rule of thumb, not a standard.

| Level | Length | Typical case |
|---|---|---|
| Light | 1 to 2 pages | One clear feature, one team, low risk |
| Standard | 3 to 8 pages | A large feature or work across teams |
| High risk | 8 pages or more, or annexes | New product, regulated area, AI or safety risk |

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

Echo is already built, so its risk is not "we will build the wrong thing". Its risk is that **gaps stay invisible** until they cause harm. Nobody has measured its accuracy. Its job history is lost when the service restarts. The Echo PRD names what exists, what does not exist and what a stakeholder must decide.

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

This skill covers the parts of a PRD and the documents next to it. The most common failure is not a missing section. It is a PRD that swallows three other documents and that nobody can maintain.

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

Echo has these non-goals:

- It does not say **who** spoke. Speakers are only "speaker 1", "speaker 2" and so on.
- It is not a hosted service for many customers.
- It does not transcribe during a live call.

Without the first line, a reader could expect names in the transcript. A tester could report it as a bug. A salesperson could promise it. One short line prevents all three.

### Say what you do not know

A strong PRD marks its unknowns. The Echo PRD gives labels to its claims.

| Label | Meaning |
|---|---|
| Verified | Confirmed in the product as built |
| Gap | Needed but not built |
| Open | Not known from the evidence |
| Decision | Waits for a stakeholder |

For example, Echo's users are marked **open**: nobody has decided if Echo is for one operator, a small team or a product for others. That one answer changes access control, storage and about half of the non-functional requirements. A PRD that invents a user would hide this problem.

### Strong and weak

| A strong PRD | A weak PRD |
|---|---|
| Says what it does not know | Quotes numbers that nobody measured |
| Gives each requirement a test | Says "fast" or "easy to use" with no limit |
| Separates built from proposed | Calls implementation a requirement |
| Names open decisions and who owes them | Argues for a decision that is already made |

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

This skill covers how to state a problem and how to name the people who have it. If the problem is wrong, good code only delivers the wrong thing faster.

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

Echo states its problem like this: teams need meeting transcripts, but they cannot or will not send recordings to a cloud vendor, because of confidentiality, rules or cost. The Echo PRD also admits that this statement is **inferred** from the architecture. No person wrote it down before the build. Treat such a sentence as a guess until someone confirms it.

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

This skill covers how to write requirements that people understand in one way only. Unclear requirements are a main cause of rework: the team builds a thing, and then builds it again.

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

This skill covers how to prove that a requirement is met. A requirement without a test starts an argument at the end of the project.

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
Scenario: Job history survives a restart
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

You do not need to solve all of them. You must **decide** each one: handle it, refuse it, or name it as a known limit. Echo names a known limit: when people speak at the same time, the transcript and the speaker labels get worse.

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

Sometimes an exact check is possible. Echo has an optional grammar clean-up. Its requirement: the clean-up must not change the spoken words. The criterion: after you remove punctuation and capital letters, the words before and after are the same. If a passage fails, the system keeps the original.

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
