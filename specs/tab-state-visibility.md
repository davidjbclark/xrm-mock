# Tab state and visibility (#136)

`TabMock` owns display state, content mode and effective tab visibility.
`StandardControlMock` reveals its section when a hidden control is shown.
The form binds tabs to their original event owner, including later additions.
No browser or Dataverse calls are needed.

- [x] AC1. Given a generated or seeded tab, changing its display state dispatches handlers in registration order with the original form, global context and tab source. Repeated assignments do not dispatch. Removal preserves unrelated handlers; variables are scoped to one dispatch.
- [x] AC2. Given a tab, content defaults to `cardSections`; `singleComponent` and `cardSections` round trip independently of display state. The exported mock exposes these methods despite their absence from current Xrm typings.
- [x] AC3. Given two sections, hiding one preserves the tab and sibling; hiding both hides the tab. Explicit tab visibility remains independent of section flags. Empty tabs retain their configured visibility.
- [x] AC4. Given a hidden control in a hidden section, showing it reveals that section and preserves sibling visibility. Parentless controls still toggle normally.

Regression review: dispatching against the latest global form is caught by retaining a tab generator across initialisations. Mutating section flags from `tab.setVisible` is caught by asserting both section flags. Revealing all sections from a control is caught by a hidden sibling assertion.

The scheduled task authorizes implementation and verification through release.

Verification: the focused `TabStateChange` command initially failed both tests with zero callbacks; the identical check then passed. The strict consumer initially produced only the five expected TS2339 errors for the missing content methods; after implementation it compiled. The focused `Tab visibility` command initially failed because the tab stayed visible and the parent section stayed hidden; its two companion cases already passed. The identical check then passed all four visibility tests. All seven regressions pass in `npm run build`, alongside 522 tests in 78 suites, lint, source and test type checks, strict consumer declarations, CommonJS and AMD builds. The issue and architecture, style and verification guidance were re-read after implementation; no deviations remain. CI additionally compiles and runs the strict consumer from an isolated package installation.
