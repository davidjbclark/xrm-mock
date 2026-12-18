---
description: Plan, review or implement one xrm-mock feature
---

Run one action, defaulting to `status`.

$ARGUMENTS

- `new <title>` creates and selects `specs/<short-name>.md`. Keep it to scope, open questions, numbered examples (given, when, then), the owning mock or generator and a test checklist such as `- [ ] T1 Restore an empty field (AC1)`. Never overwrite a spec.
- `switch <path>` selects a spec. `status` reports open questions, approval and the next task.
- `review` finds a plausible wrong implementation and the assertion that would catch it. Check failure effects and compatibility against the constitution. `approve` records explicit user approval of the current plan. Revisit approval when the plan changes.
- `implement` takes the first unchecked task in the approved plan. Load `test-first` and pause at red for review. After review, finish that cycle and record the test, failure and passing checks beside the task before ticking it.
