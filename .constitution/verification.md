# Verification

Run `npm ci` on a fresh checkout. Use [test-first](../.opencode/skills/test-first/SKILL.md) for each changed behaviour.

## Example

The [OnChange tests](../test/xrm-mock-generator/attribute.test.ts) check which handler still fires after removing one of two callbacks with the same name. A separate test repeats the removal. Checking only that the removed handler stays silent would miss a bug that removes both.

```sh
npm run test-no-cover -- --runTestsByPath test/xrm-mock-generator/attribute.test.ts -t "OnChange" --reporters=default --verbose
```

Substitute the path and test name. The reporter flags show which tests ran in agent sessions. Drop `-t` and its value to run the whole file.

## Before completion

- For public typing changes, exercise the package in [the strict consumer](../test/consumer/consumer.ts). Run `npm run tsc` before `npm run test:types` so declarations are current.
- Preserve public API compatibility, cover declaration changes in the strict consumer and document breaking changes. The build checks source and tests against the compiler flags and strict diagnostic baseline. Update the baseline with `node scripts/check-strict.mjs --update` when removing existing diagnostics.
- Run `npm run build` for code changes. It builds both formats, lints, checks consumer types and runs Jest with coverage. Include regenerated `dist/` changes. Never hand-edit them. [CI](../.github/workflows/ci.yml) checks for drift and tests the packed module.
- Report the failing and passing results per criterion, build status and any unverified work.
