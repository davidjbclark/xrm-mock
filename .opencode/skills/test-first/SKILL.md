---
name: test-first
description: Require a failing TypeScript test before implementing one xrm-mock behaviour.
---

1. **Red.** Write one Jest test in `test/**/*.test.ts` through the public API. Assert what changes and what must stay unchanged. Run the [focused test](../../../.constitution/verification.md#example) before editing `src/`. For type-only changes, write a strict consumer test first.
2. **Check the failure.** Show the command, test name, expected result and actual failure. Stop on setup errors, zero matches or unrelated failures. Only the intended diagnostic counts for a type test. If green, check whether the example misses the defect or the behaviour already works. Pause when review is requested.
3. **Green.** Make the smallest fix. Rerun the identical check. Never weaken or skip an assertion to pass.
4. **Refactor.** Simplify and rerun the affected suite. Repeat from red for each distinct failure. [Verify](../../../.constitution/verification.md#before-completion) before closing the task.
