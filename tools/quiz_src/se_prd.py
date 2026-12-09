"""Practice questions for Product Thinking, skills 1-5."""
from _q import MC, MF, save

PRD = {
1: [
    MC("A PRD serves mainly as …", ["a detailed engineering schema spec", "a daily sprint engineer queue", "a shared what-and-why decision", "an annual company budget sheet"], 2, "It records agreed product decisions about what to build, for whom and why before coding starts."),
    MC("Which work benefits most from a PRD?", ["A one-line config typo fix", "Routine library patch update", "Cross-team workflow feature", "Internal dead-code cleanup"], 2, "Cross-team work is where unshared mental models diverge fastest and cost the most to untangle."),
    MF("There is one official PRD template.", False, "Myth. No official PRD standard exists; teams adapt templates to fit risk and audience."),
    MC("A PRD edited silently at any hour becomes …", ["a strict legal compliance rulebook", "a vague document nobody trusts", "a locked technical schema spec", "an immutable project milestone"], 1, "If any reader can alter core commitments unnoticed, there is no shared agreement to point to."),
    MC("How many owners should maintain one PRD?", ["One named owner", "One per engineering squad", "Zero so anyone edits freely", "Every review stakeholder"], 0, "A document owned by everyone quickly ends up maintained by no one."),
],
2: [
    MC("Where do database schemas and service diagrams belong?", ["Product Requirements Doc", "Technical design doc", "Quarterly product roadmap", "Sprint engineering backlog"], 1, "Schemas and component choices explain how to build it, which belongs in the technical design doc."),
    MC("Which statement belongs inside a PRD?", ["Run inference via local Ollama", "Store transcript jobs in Postgres", "Keep all recordings on local host", "Dispatch audio over RabbitMQ"], 2, "Local-only processing is a hard product constraint; the other three are swappable engineering choices."),
    MC("In a PRD, a non-goal states …", ["a deferred low-rank stretch wish", "an outcome left out on purpose", "a failed experiment from v1", "an unresolved delivery bottleneck"], 1, "A non-goal draws an explicit border around scope for engineers, testers, and sales."),
    MF("Marking an item 'Open' in a PRD is safer than guessing an answer.", True, "Fact. Named unknowns invite a stakeholder decision instead of hiding guesses as facts."),
    MC("How can you spot implementation inside a PRD requirement?", ["Count total characters per line", "Check whether wording avoids MAY", "Ask if new tech swaps rewrite it", "Check who attends standup calls"], 2, "If choosing a cleaner technical method forces the requirement text to change, move it to the design doc."),
],
3: [
    MC("Which line states a user problem rather than a solution?", ["Build an exec stats dashboard", "Add automatic GPT meeting tags", "Managers miss open actions", "Migrate jobs into SQLite tables"], 2, "Naming managers and the difficulty leaves implementation open; dashboards, AI tags, and SQLite lock in a solution."),
    MC("Which user research question yields the strongest facts?", ["Would you buy a summary tool?", "Do you think transcripts help?", "When did you last need notes?", "Would you pay ten euros monthly?"], 2, "Past-event questions uncover real habits and workarounds; future guesses invite polite agreement."),
    MF("Usage data shows why people act as they do.", False, "Myth. Telemetry tells you what users did and how often; interviews show why they acted that way."),
    MC("Jobs to be Done focuses primarily on …", ["customer age and company band", "real progress sought in context", "final UI styling and branding", "monthly seat subscription pricing"], 1, "Customers hire products to make practical, emotional, or social progress in a specific situation."),
    MC("You lack proof for an important PRD claim. What next?", ["Drop the claim and hide the risk", "Invent a plausible target share", "Tag it assumption and test plan", "Present it as verified research"], 2, "Weak evidence is fine at draft stage as long as you label it honestly and state how to check it."),
],
4: [
    MC("Which requirement can QA verify unambiguously?", ["The whole web UI feels effortless", "Large audio streams save quickly", "Jobs pass with the model disabled", "Fault handling stays strong daily"], 2, "A tester can disable the language model and verify that plain transcription still finishes."),
    MC("A requirement joined with 'and' usually hides …", ["two separate testable rules", "an optional nice-to-have note", "a hidden vendor constraint", "a deferred platform non-goal"], 0, "Split compound lines so each requirement has one independent check and priority."),
    MC("Which line states a non-functional requirement?", ["Users export transcript Markdown", "Operators purge deleted sessions", "Data stays local host by default", "Output separates every speaker ID"], 2, "The default privacy boundary limits how the system operates rather than naming a user action."),
    MC("Under RFC 2119, SHOULD tells implementers …", ["always build with no exception", "pause and justify any exception", "never ship in the first release", "treat the rule as fully optional"], 1, "SHOULD allows exceptions only after deliberate weighing of trade-offs, unlike MAY."),
    MC("Which EARS template forces explicit failure handling?", ["While running, display percent", "Where opted in, keep raw words", "If X fails, trigger fallback Y", "The system records every log ID"], 2, "The unwanted-event shape ('If …, then …') guarantees a defined fallback when things fail."),
],
5: [
    MC("When should acceptance criteria be drafted?", ["Right before final prod tag", "Before implementation starts", "Only when a defect is logged", "Only for risky compliance work"], 1, "If the team cannot agree on acceptance checks up front, the requirement is still vague."),
    MC("In Gherkin syntax, the 'Given' clause defines …", ["starting state preconditions", "user UI clicks starting flows", "expected visible output checks", "sprint urgency & priority level"], 0, "Given sets the starting state, When performs the event, and Then asserts observable outputs."),
    MC("A Scrum Definition of Done applies across …", ["one tricky feature ticket only", "all shipped engineering items", "high-severity prod bugs only", "annual legal compliance audits"], 1, "Definition of Done sets the shared bar for every item; acceptance criteria belong to one item."),
    MC("What does the 'V' represent in INVEST?", ["Verifiable by automation", "Valuable to the end user", "Visible on release boards", "Versioned in changelog"], 1, "A vertical user story delivers tangible customer or operator value on its own."),
    MC("What are the Three Cs of a healthy user story?", ["Code, Cost, and Customer signoff", "Card, Conversation, Confirmation", "Scope, Schedule, and Criteria", "Clarity, Check, and Commitment"], 1, "A brief card sparks conversation and settles into concrete confirmation tests."),
    MF("Acceptance steps stay stronger when they avoid button names and screen layout.", True, "Fact. Visual details change often, while user intent and observable behaviour remain testable."),
],
}
save("se", "prd", PRD)
