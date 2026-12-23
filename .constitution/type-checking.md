# Type-checking migration

Source and Jest tests share `noImplicitAny` in [tsconfig.json](../tsconfig.json).
[tsconfig.test.json](../tsconfig.test.json) includes all source and `test/**/*.test.ts`
files. `npm run test:check` checks that complete project, independently of which
tests Jest runs. `npm run build` runs it in every CI matrix job. The package
consumer remains fully strict and is also compiled and executed from the tarball
against the supported TypeScript and Xrm versions.

## Baseline and verification for #116

Measured on 2026-12-23 at main `512e9c8`, with TypeScript 5.9.3 and
`@types/xrm` 9.0.99:

| Command | Before | After |
| --- | --- | --- |
| `npx tsc -p tsconfig.json --noEmit --noImplicitAny` | 5 diagnostics | 0 |
| `npx tsc -p tsconfig.test.json --noImplicitAny` | 23 diagnostics, including the 5 source diagnostics | 0 |
| `npx tsc -p tsconfig.json --noEmit --strict` | 261 diagnostics | 257 |

The source failures were an inferred null property in default organization
settings, the process dictionary constructor parameter, and notification helper
parameters. Test failures included untyped fixtures, a lookup indexed through the
generic attribute value union, and the CommonJS release helper import. Concrete
types and [the helper declaration](../scripts/npm-release.d.cts) resolve these
without suppressions. The strict consumer first rejected an assertion that the
dictionary parameter was typed (TS2322); the assertion and string-entry runtime
check now pass. Runtime behavior is preserved.

## Next steps by area

1. **Return paths.** `--noImplicitReturns` currently reports one TS7030 in
   `UiMock.getFormType` when a selector has no current item. Reproduce that path
   before choosing a return value; then enable the flag for source and tests.
2. **Initialization.** Full strict checking reports seven TS2564 diagnostics:
   side pane state, attribute dirty state, choice options, current view,
   organization geography, save mode and form notifications. It also reports two
   TS2454 diagnostics for collection lookup and form selection locals. Establish
   defaults or model absence explicitly, with tests for unconfigured fixtures.
   Avoid definite-assignment assertions that hide missing state.
3. **Nullability.** Review optional component inputs and property declarations
   across attributes, controls, metadata, context, device, user settings and the
   Xrm root. Decide which fixtures have defaults and which APIs can return null
   or undefined. The explicit organization-settings return type exposes its
   existing null default country code under strict checking; keep that runtime
   behavior until its contract is reviewed. Required-value checks, save behavior
   and ownership must remain covered.
4. **Overloads and callbacks.** Reconcile generator overloads, typed form/page
   and collection lookups, event handler variance, and Xrm promise callbacks.
   Preserve public overloads, legacy APIs and async rejection behavior. Add strict
   consumer cases for each changed declaration before adjusting implementations.

The remaining strict diagnostics are TS2322 (187), TS2345 (28), TS18048 (15),
TS2564 (7), TS2532 (6), TS2352 (4), TS2769 (4), TS2394 (3), TS2454 (2), and
TS2366 (1). These are a migration baseline, not an enabled strict build gate.
Refresh the commands and counts as each area changes.

## Public declaration guidance

This change narrows `ProcessDictionaryMock`'s constructor parameter from `any`
to `string`, matching its string index and value interface. Pass a process ID or
name string; numeric or object inputs previously accepted through `any` now fail
compilation. Its stored entry and emitted JavaScript are unchanged. No other
public declaration changes are intended. The release-helper declaration is a
development boundary and is outside the npm package's `dist` and `build` files.

The #115 correction adds `null` to named and indexed `FormContextMock` attribute
and control lookup results, matching their existing runtime behavior and
`PageMock`. Strict callers must guard those results; array overloads and generic
inference are unchanged. The strict consumer keeps unguarded examples in an
uncalled function and exercises guarded lookups against both form APIs. This is
a small typing fix released as a minor version, with its source compatibility
impact documented in the README. It does not change emitted JavaScript or the
257-diagnostic full-strict baseline above.

Future nullability and overload changes need separate migration notes and strict
consumer coverage. Enabling `noImplicitAny` does not remove intentional, explicit
`any` in Xrm interfaces or enable the remaining strict flags.
