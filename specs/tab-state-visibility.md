# Tab state and visibility (#136)

`TabMock` owns display state, content mode and effective tab visibility.
`StandardControlMock` reveals its section when a hidden control is shown.
The form binds tabs to their original event owner, including later additions.
No browser or Dataverse calls are needed.

- [ ] AC1. Given a generated or seeded tab, changing its display state dispatches handlers in registration order with the original form, global context and tab source. Repeated assignments do not dispatch. Removal preserves unrelated handlers; variables are scoped to one dispatch.
- [ ] AC2. Given a tab, content defaults to `cardSections`; `singleComponent` and `cardSections` round trip independently of display state. The exported mock exposes these methods despite their absence from current Xrm typings.
- [ ] AC3. Given two sections, hiding one preserves the tab and sibling; hiding both hides the tab. Explicit tab visibility remains independent of section flags. Empty tabs retain their configured visibility.
- [ ] AC4. Given a hidden control in a hidden section, showing it reveals that section and preserves sibling visibility. Parentless controls still toggle normally.

Regression review: dispatching against the latest global form is caught by retaining a tab generator across initialisations. Mutating section flags from `tab.setVisible` is caught by asserting both section flags. Revealing all sections from a control is caught by a hidden sibling assertion.

The scheduled task authorizes implementation and verification through release.
