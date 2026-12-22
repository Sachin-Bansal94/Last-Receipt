# What should we build tonight?

**Pick 1: Last Receipt.** A green test suite doesn't tell you what happens if the process dies between saving a result and advancing a checkpoint. Find out by killing disposable copies of a real job, comparing them to a clean run, and handing the maintainer the smallest reproducible discrepancy or a bounded statement of what held. The system must itself survive the same test. See [design](ARCHITECTURE.md).

## Decision model

[Official rubric](https://www.wemakedevs.org/hackathons/nightshift), applied as speculative design ceilings, not judge results or probabilities. T = Tirion + SonarQube /25; O = Omega /25; J = joint use /20 (official tie-break); U = useful and trustworthy /20; V = video /10. Total is their sum. Separate 1–5 diagnostics, higher better: N novelty vs known alternatives, F feasibility by tonight, A unattended workload, R recovery simplicity, S Sonar relevance, M morning handover. No bonus points mixed in. U and V already measure real use and demo. Estimates assume working auth, real inputs and a passing gate; missing a qualifier eliminates even a 100. A two-point spread is not meaningful on its own.

|#|Recurring chore → concrete output|T|O|J|U|V|Total|N|F|A|R|S|M|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|1|Last Receipt: job restart audit → missing/duplicate result witness|22|25|19|19|10|95|5|4|5|4|4|5|
|2|Green Blind Spots: surviving boundary mutations → distinguishing test|23|23|19|18|9|92|4|4|5|5|5|5|
|3|Order Witness: flaky suite → minimal contaminating predecessor|21|24|18|19|9|91|4|4|5|5|4|5|
|4|Consumer Canary: API change → first downstream compile break and adapter test|22|21|18|19|9|89|4|3|4|5|4|5|
|5|Debt Parole: Sonar refactor → replayed behavioral equivalence dossier|24|21|20|16|8|89|3|3|3|4|5|4|
|6|CI split verdict: failing vs parent SHA → minimal failing command|19|22|16|18|8|83|3|3|4|4|3|4|
|7|Upgrade isolator: dependency batch → smallest incompatible subset|20|22|17|18|8|85|3|2|5|4|3|4|
|8|Config shadow: defaults vs effective settings → ignored override test|20|20|17|17|8|82|4|4|3|5|4|4|
|9|Migration rehearsal: disposable DB → forward/rollback row delta|19|23|16|18|9|85|4|2|5|3|3|5|
|10|Release receipt: tarball vs checkout → missing export proof|20|20|17|18|8|83|4|4|3|5|3|5|
|11|Time-zone patrol: DST and offset matrix → smallest date counterexample|19|21|16|17|9|82|4|4|5|5|3|4|
|12|Runbook verifier: stale snippets → executable documentation diff|19|19|15|16|8|77|2|4|3|4|3|4|
|13|Cache alibi: warm vs clean build → undeclared input witness|18|22|15|18|8|81|5|2|5|3|3|5|
|14|Retry accountant: transient fault traces → excessive attempt regression test|21|22|18|17|8|86|4|4|4|4|4|4|
|15|Warning ratchet: stale suppressions → individually verified removal patch|23|18|19|16|7|83|3|4|3|5|5|4|
|16|Locale sweep: translated placeholders → failing render and safe fallback|19|20|16|17|8|80|3|4|4|5|3|4|

## Attack the shortlist

1. **Last Receipt:** Could be a staged self-test. Separate the subject (actual report/event reducer used every shift) from the Omega controller; test the same compiled artifact on genuine development/run data, not a broken demo branch. Offer a documented external adapter contract. No injected bugs, no production kills. If no discrepancy, show tested boundaries and an untested one if any, not an imaginary rescue. Lose the slot if a safe kill cannot be isolated.
2. **Green Blind Spots:** [Stryker already owns mutation testing](RESEARCH.md#competitive-baseline). Added value is the reviewed test that passes original and fails mutant. Equivalent mutants and test gaming can bury the win. Limit to comparison operators, inspect assertions, label unresolved survivors. Substitute only if a suitable tested module exists.
3. **Order Witness:** The organizer already suggests flaky tests. A minimal A→B failure with B-alone and B→A controls is stronger, but separate Node processes can erase shared state. Require a real shared-process suite and independent reproductions. Do not manufacture a flake; third because there's no suite here yet.
4. **Consumer Canary:** Without old/new releases and a permitted downstream consumer this becomes a dressed-up API diff. Require pinned consumer builds before and after; no suitable history in this workspace. Reject tonight.
5. **Debt Parole:** Strongest direct Sonar loop, but nearly the organizer's debt crew. Empty backlog, false equivalence and forced issue creation are fatal risks. Reuse its real issue → Tirion → rescan discipline, not its premise. Wins the official tie-break over 4, not the decision.

## Finalist architectures

|Choice|Omega unit and durable key|Tirion deliverable and proof|Main constraint|
|---|---|---|---|
|1|One clean/control + interruption case per revision, input, boundary and seed|Regression test or hardening patch; clean/resumed set comparison + gate|Child isolation, reliable rendezvous|
|2|One mutation per source span/operator/base|Test-only diff; original passes, mutant fails, gate|Mutation engine, equivalent survivors|
|3|One order per suite, permutation and environment|Isolation patch; matched repeats + gate|Real order dependence, noisy negatives|

Pick 1 because the same evidence answers two different questions: did the work survive, and can the morning report be trusted? It produces useful negative results even on a new codebase. Its edge disappears if the controller merely prints a restart message. Require the independent comparison before investing in presentation. If #1 misses the early isolation gate, switch to #2 on real reducer logic, retaining the same orchestration and report; never claim a kill of a test subject proves Omega recovery. Reject generic log summarizers, cosmetic chat agents, speculative fixes and any plan requiring prewritten successes.
