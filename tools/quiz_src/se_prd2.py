"""Practice questions for Product Thinking, skills 6-19."""
from _q import MC, MF, NUM, save

PRD = {
6: [
    MC("Which product risk asks whether users truly want the feature?", ["Customer value & desire risk", "Screen usability & flow risk", "Stack engineering build risk", "Legal & margin viability risk"], 0, "Value risk checks whether people care enough to adopt and stick with the solution."),
    MC("When support tickets and usage logs tell opposing stories, do what?", ["Ignore logs because counts lie", "Trust interviews as sole proof", "Compare them with observation", "Pick whichever fits roadmap"], 2, "Pairing quantitative telemetry with direct observation explains why metrics behave unexpectedly."),
    MC("Which assumption belongs at the top of your discovery queue?", ["Cheapest cosmetic copy tweak", "High harm if wrong and unverified", "Oldest backlog wish from Q1", "Highest-ranking leader hunch"], 1, "Test high-danger, low-certainty assumptions first because a mistake there invalidates the whole plan."),
    MF("Five interviews tell you what share of all users has a problem.", False, "Myth. Small interviews uncover problems and causes; estimating population share takes wider quantitative data."),
],
7: [
    MC("Launch date and headcount are locked. Which lever absorbs new work?", ["Nothing shifts during the sprint", "Product scope trims items out", "Target release dates slip out", "Automated QA verification drops"], 1, "With time and team fixed, scope is the honest lever—every new addition displaces something else."),
    MC("In Shape Up, an 'appetite' represents …", ["a bottom-up task hour tally", "the time budget a bet earns", "a flat sprint velocity score", "an unallocated testing buffer"], 1, "Appetite fixes how much time a problem merits and shapes the solution to fit inside it."),
    MC("Which slice delivers a genuine thin vertical increment?", ["Complete PostgreSQL schema setup", "Every backend HTTP route ready", "One working end-to-end WAV job", "Complete static screen mockups"], 2, "One working file path across storage, worker, and UI delivers real user value immediately."),
    MF("An MVP is a low-quality version of every feature.", False, "Myth. An MVP is one small, complete slice built cleanly enough to learn from real use."),
],
8: [
    NUM("RICE: reach 100, impact 2, confidence 50%, effort 4. Score?", 25, "100 x 2 x 0.5 = 100, then 100 / 4 = 25."),
    NUM("WSJF: cost of delay 9, duration 3. Score?", 3, "9 / 3 = 3."),
    MC("What Kano feature triggers anger if broken yet zero praise when working?", ["Attractive delighter item", "Must-be baseline expectation", "Indifferent UI detail item", "Reverse unwanted complexity"], 1, "Must-be traits (like job durability) are invisible until missing, when trust drops sharply."),
    MF("Two items with close RICE scores of 160 and 150 need discussion rather than blind faith in the rank.", True, "Fact. RICE inputs are rough estimates, so small score gaps show no meaningful winner by themselves."),
],
9: [
    MC("Which statement measures an outcome rather than output?", ["Merged summary worker handler", "Halved job failures in prod", "Closed forty Jira sprint tickets", "Published signed final PRD v2"], 1, "Closing tickets and shipping docs are outputs; fewer failures changes real user experience."),
    MC("What role does a guard-rail metric play during a launch?", ["Catches hidden harm elsewhere", "Names the headline release KPI", "Forecasts two-year net revenue", "Replaces discovery user calls"], 0, "Guard rails make sure winning one metric (say, speed) does not break reliability or accuracy."),
    NUM("SLO 99% on 2000 requests. How many may fail?", 20, "1% of 2000 is 20."),
    MC("How does an SLA go beyond an internal SLO?", ["Adds binding contract penalty", "Omits strict latency targets", "Tracks engineering cycle times", "Monitors host CPU usage alone"], 0, "An SLA binds the provider to explicit customer consequences such as credits when missed."),
],
10: [
    MC("Which document shape answers 'Why fund this market bet now?'", ["Detailed sprint ticket list", "Two-page PR/FAQ or pitch case", "Screen-by-screen UI figma spec", "Production on-call runbook"], 1, "An executive PR/FAQ or business case weighs customer value, cost, and strategic risk."),
    MC("Which element is NOT part of a Shape Up pitch?", ["Fixed project time appetite", "Explicit out-of-scope no-gos", "Task-level hour breakdowns", "Risky edge rabbit holes"], 2, "Pitches state problem, appetite, solution sketch, rabbit holes, and no-gos—leaving ticket slicing to the team."),
    MC("Amazon's PR/FAQ method opens by drafting …", ["the normalized data model", "the customer launch release", "the regression test suite", "the annual hiring headcount"], 1, "Writing the future press release tests whether the user value proposition actually matters."),
    MF("Hybrid PRDs that combine product scope with an AI risk section are normal for real teams.", True, "Fact. Match sections to real project risks instead of forcing every team into one rigid template."),
],
11: [
    MC("A technical design document settles mainly …", ["how architecture satisfies PRDs", "why customers want the product", "when marketing starts launches", "who owns quarterly hiring"], 0, "The PRD holds what and why; the technical design owns components, schemas, and trade-offs."),
    MC("Which core field belongs in a Nygard ADR?", ["Decision consequences logged", "Automated line test count", "Team sprint velocity score", "Marketing embargo go date"], 0, "An ADR records Title, Context, Decision, Status, and both positive/negative Consequences."),
    MC("Which architectural decision merits the deepest peer review?", ["Tooltip copy phrasing tweak", "JSON debug log line format", "Public versioned API schema", "Private helper variable name"], 2, "Hard-to-reverse boundaries like public APIs and schemas deserve heavy early review."),
    MF("A design with only one option shows strong judgment.", False, "Myth. Laying out genuine alternatives proves you weighed trade-offs before locking in one path."),
],
12: [
    NUM("Three-point estimate: O 2, M 4, P 12. Expected?", 5, "(2 + 16 + 12) / 6 = 5."),
    MC("Someone says 'This must launch by next Friday.' What is that?", ["A probability-backed estimate", "An externally fixed target date", "A time-boxed discovery spike", "A documented risk mitigation"], 1, "A desired deadline is a target; estimates measure likely duration and highlight scope trades."),
    MC("In project planning, what output does a spike deliver?", ["Production-hardened service", "Verified insight on one doubt", "Public beta announcement", "Categorized customer bugs"], 1, "Spikes trade a small, fixed block of time for technical certainty before committing scope."),
    MC("Which milestone gives reviewers objective pass/fail proof?", ["Backend work eighty percent set", "Audio uploads return live text", "Strong forward sprint velocity", "Almost ready for dogfood run"], 1, "Demonstrable end-to-end user behaviour is verifiable; percent-complete guesses are subjective."),
],
13: [
    MC("What safeguard belongs inside every non-deterministic AI spec?", ["Named fallback when quality drops", "Vendor marketing name locked in", "Full system prompt pasted raw", "Strict zero-hallucination pledge"], 0, "Every model fails on edge cases; define how quality is checked and what fallback runs instead."),
    MC("Why must evaluation sets score input slices separately?", ["Checks complete much faster", "Means hide failing subgroups", "Skips rare edge-case labels", "Compliance bans pooled means"], 1, "High overall accuracy can hide total failure on accented speech or noisy conference rooms."),
    MF("A prompt that forbids a behaviour guarantees it will not happen.", False, "Myth. Prompts are requests, not guarantees; add deterministic post-checks and defined fallbacks."),
    MC("What core duty does GDPR Article 25 enforce?", ["Built-in default data hygiene", "Mandatory account deletion API", "72-hour incident press notice", "Signed parental consent flow"], 0, "Data protection by design and by default limits collection, retention, and exposure upfront."),
    MC("Name the fourth function alongside Govern, Map, and Measure in NIST AI RMF.", ["Monitor models hourly", "Manage identified risks", "Mitigate all prompt bugs", "Model latency ceilings"], 1, "NIST's four cyclical functions are Govern, Map, Measure, and Manage."),
],
14: [
    MC("A production kill switch is an example of which feature flag?", ["Short release branch toggle", "A/B statistical experiment flag", "Production ops control flag", "Plan tier permission toggle"], 2, "Ops flags let operators disable degraded behaviour quickly without pushing new code."),
    MC("When should engineering design and test the rollback path?", ["After paging on-call at launch", "Before shipping the release", "Only after customer escalations", "During next quarter cleanup"], 1, "Schema mismatches and state changes make emergency rollback impossible unless planned early."),
    MC("What does a blameless post-incident review seek first?", ["Identify who merged the PR", "Systemic causes and next fixes", "Soften impact before leadership", "Queue fresh roadmap features"], 1, "Focusing on system causes keeps teams honest so real root bugs get fixed permanently."),
    MF("Every old feature flag adds a code path that still has to be tested until it is removed.", True, "Fact. Stale flags bloat branching and hide bugs; retire them once rollout finishes."),
],
15: [
    MC("When should you consult security, legal, or ops stakeholders?", ["Week one while text is cheap", "Right after closed beta opens", "Only when review blocks launch", "At final go/no-go freeze week"], 0, "Surfacing privacy or operational blocks early tweaks a paragraph instead of scrapping a build."),
    MC("How many people should own final sign-off on one open decision?", ["One explicit named decider", "Two co-leads splitting vote", "Everyone attending the review", "Zero so consensus emerges"], 0, "Many people give input, but one named decider prevents stalls when views conflict."),
    MF("Silence in a review means agreement.", False, "Myth. Quiet reviewers may simply disagree or not have read; invite their call directly."),
    MC("How do you turn down an unplanned stakeholder request cleanly?", ["Say impossible and close chat", "Offer scope trade and real cost", "Say yes verbally then drop it", "Blame another squad capacity"], 1, "Stating what moves out or delays lets the stakeholder make an informed trade."),
],
16: [
    MC("What separates true product strategy from a feature wish list?", ["Dates for every sprint ticket", "Explicit choices of what to skip", "Every feature customers asked", "Flat split across engineering"], 1, "Without clear trade-offs—who not to serve first and what to refuse—strategy has no teeth."),
    MC("Which phrasing states a genuine measurable Key Result?", ["Build local retry harness", "Run weekly reliability sync", "Zero lost jobs across restarts", "Improve product dependability"], 2, "Key results measure observable change in system or user state, not completed meetings or tasks."),
    NUM("Build cost 90000, saving 45000 a year, running cost 15000 a year. Payback in years?", 3, "Net saving is 30000, and 90000 / 30000 = 3."),
    MF("On a roadmap, items marked 'Later' show direction rather than a committed launch date.", True, "Fact. Certainty drops with distance, so later horizons stay flexible until discovery matures."),
],
17: [
    MC("What should you examine first when reviewing a teammate's PRD?", ["Consistent requirement IDs", "Clear real user problem first", "Database schema efficiency", "Proposed Q3 sprint deadline"], 1, "Don't polish wording or designs until the underlying user problem and evidence hold up."),
    MC("When delegating work to grow a mid-level engineer, provide …", ["step-by-step exact shell lines", "problem, goal, and clear limits", "hands-off radio silence", "launch date without context"], 1, "Owning the outcome inside stated constraints builds engineering and product judgment."),
    MC("Which archetype is one of Will Larson's four staff patterns?", ["Focused deep problem Solver", "Agile sprint backlog Master", "Dedicated product copywriter", "Full-time QA test runner"], 0, "Larson's four staff archetypes are Tech Lead, Architect, Solver, and Right Hand."),
    MF("Rewriting a junior's document is the best way to teach.", False, "Myth. Leaving crisp blocking questions lets the author practise the thinking and own the repair."),
],
18: [
    MC("What expands most when stepping up from mid to senior engineer?", ["Raw typing speed on boilerplate", "Handling ambiguity across teams", "Drafting longer wiki manuals", "Joining more status ceremonies"], 1, "Senior scope brings open-ended problems where multiple people rely on your decisions."),
    MC("What makes an impact log bullet credible at review time?", ["Specific personal action & result", "Broad squad release cheerleading", "Raw private user account data", "Full list of frameworks touched"], 0, "State what you decided and shipped, backed by measurable outcomes you can stand behind."),
    MF("Finishing a course gives you a senior salary.", False, "Myth. Compensation tracks owned scope, proven business outcomes, market tier, and location."),
    MC("Before entering a compensation talk, how do you prepare ranges?", ["Anchor on one three-year quote", "Triangulate fresh local bands", "Wait passively for first offer", "Skip base vs equity comparison"], 1, "Compare multiple current sources matched by role, level, country, and total package."),
],
19: [
    MC("'Share transcripts with anyone by public URL' breaks Echo via …", ["confidentiality & privacy leak", "inconsistent typography scales", "minor punctuation typo defects", "verified unit suite pass rates"], 0, "Public links defeat Echo's core constraint that confidential audio and notes stay private."),
    MC("Promising '40% higher engagement' with zero current data is …", ["an ambitious OKR stretch target", "an unbacked invented claim", "a strict release non-goal line", "an operational SLA limit rate"], 1, "Without a baseline measurement, percentage jump promises are fictional numbers."),
    MC("Which item inside the broken Capstone belongs in design, not PRD?", ["Export meeting actions only", "Add new Postgres table schema", "Disallow public share URLs", "Baseline metric: not measured"], 1, "Naming PostgreSQL locks in storage architecture rather than describing user behaviour."),
    MC("What proves a finished PRD actually works on its own?", ["Reaches twelve printed pages", "New readers pass key checks", "Author likes reading every line", "Packs six colored flow charts"], 1, "A reader outside the project should grasp problem, non-goals, tests, fallbacks, and metrics unaided."),
    MF("A shorter PRD can be a better PRD.", True, "Fact. Crisp, verifiable decisions and visible unknowns beat padded prose."),
],
}
save("se", "prd", PRD)
