---
description: Reproduce a regression and fix it test-first
---

Run one phase. Default to `status`, reporting the symptom, evidence and next step.

$ARGUMENTS

- `triage <symptom>` narrows the issue to a public call with expected and actual outcomes. `confirm` traces the cause on unchanged code.
- `test` loads `test-first` and stops at the reproduced failure for review. If the original works, report that and leave it alone.
- `fix` requires the reviewed failing test. Finish green and refactor. `verify` rechecks the original symptom and reports the project checks.
