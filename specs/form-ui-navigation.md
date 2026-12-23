# Form selection and observable UI commands (#135)

Scope: correct selector defaults, keep form type independent, expose an empty
navigation collection, seed viewport dimensions, and record UI commands in memory.
Navigation response rules and asynchronous history stay owned by NavigationStaticMock.
No browser navigation, record creation or runtime dependencies are introduced.

1. Given zero or one form, getCurrentItem returns null; with multiple forms it
   returns the flagged form or null. Form type comes from an explicit UI fixture,
   then the current/only form, then Undefined (0). Visibility stays independent.
2. Given a form item or UI, navigate/close increment their own call counters and
   refreshRibbon records each supplied optional boolean. Neither command changes
   the selected form, data, visibility or a later initialisation.
3. Given seeded dimensions, getters return them, including zero. Defaults are zero.
   setFormEntityName exposes the latest label. Supplied navigation retains identity.
4. Unconfigured error dialogs, main forms and inline/ordinary dialog navigation
   complete with undefined. Quick-create openForm and create-mode entity dialogs
   return an empty savedEntityReference list (no simulated save). Generative-page
   dialogs return an unset returnValue. Explicit fixtures
   supply saved references, custom replies and rejections using existing queues.

No open questions. This is a small additive fix with documented default corrections.

- [x] Selector/form type and visibility regressions
- [x] Generated and directly constructed UI commands, seeds and isolation
- [x] Navigation defaults, configured replies, failures and asynchronous history
- [x] Strict consumer, full build, distribution and packed package verification

Test-first evidence: the focused `form-commands.test.ts` and
`navigation-results.test.ts` run failed all 17 initial regressions before source
changes (non-null/undefined selectors, throwing methods, missing navigation and
placeholder strings). The identical command then passed all 17. The strict consumer
first reported TS2353 for missing fixtures and four TS2339/TS2551 history properties;
the identical `npm run tsc` / `npm run test:types` check now passes. A separate
`--no-cache` run of "generative dialog" failed with undefined instead of
`{ returnValue: undefined }`, then passed after its source change. Two more outcome
preservation cases bring the new regression files to 19 tests.

Reviewed every issue criterion and the architecture, style and verification
guidelines after implementation. Kept state on the owning mocks, retained supplied
navigation/UI identities and form visibility, and reused the existing response and
promise helpers without changing history timing or rejection behavior. The full
build passes all 624 tests in 85 suites, lint, source/test checking, strict consumer,
CommonJS and AMD. Existing builder assertions now read the sole form through items
while explicitly checking the documented null selector result.

The complete distribution check and clean packed consumer pass, including strict
TypeScript compilation/execution, issue-specific runtime assertions, all 153
embedded source maps, CommonJS, deep imports and executable AMD. Release 3.26.0 is
a minor bump: the changes are bounded mock behavior and additive fixture/history
fields, with the corrected selector and placeholder defaults documented above.

References: [selector](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/formcontext-ui-formselector),
[UI](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/formcontext-ui),
[openForm](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-navigation/openform),
[navigateTo](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-navigation/navigateto),
[openErrorDialog](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-navigation/openerrordialog).
