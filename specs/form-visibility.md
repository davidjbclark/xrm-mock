# Form visibility (#92)

Form scripts can hide and restore parts of the mock UI without changing the selected form. Rendering and navigation are out of scope.

- [x] AC1. Hide one of two visible form items. Only that item becomes hidden. Show it again without changing the current item.
- [x] AC2. Toggle the header body, command bar, tab navigator and footer independently. A fresh form starts visible.
- [x] AC3. Supply a custom section during initialisation. Preserve it and provide defaults for the other sections.

`FormItemMock` owns item visibility. `UiMock` owns section defaults. Verify through the form context and check that `Xrm.Page` sees the same state.

[Visibility tests](../test/ui/visibility.test.ts) failed on the unimplemented getter and missing sections. All four now pass, including the partial UI case. The build passed 389 tests.
