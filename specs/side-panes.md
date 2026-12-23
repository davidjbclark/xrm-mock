# Side panes (#143)

Scope: model the in-memory Xrm.App.sidePanes lifecycle and separately record the
preview Xrm.Panel.loadPanel API. No browser, rendering or network activity.
The automation authorizes implementation through release.

Ownership: SidePanesMock owns its collection, selection and expansion state;
AppSidePaneMock owns supplied options and navigation inputs. PanelMock owns its
load history. The generator connects a new PanelMock on each initialisation.

Examples and checks:
- [x] T1 Given empty panes, unknown lookup and selection are undefined and state is 0.
- [x] T2 Creating a pane resolves supplied options and stable identity; omitted IDs
  are unique within the collection. Default creation selects and expands.
- [x] T3 Creating a background pane preserves selection and collapsed state;
  selecting it expands. A second command reuses the same object, navigates twice,
  and closes it without removing another pane. Record exact navigation inputs.
- [x] T4 Closing is idempotent. Closed references cannot select or remove a newer
  pane with the same ID. Duplicate live IDs reject without replacing a pane.
- [x] T5 A fresh initialisation has independent panes and Panel history; retained
  objects keep their original owner. Panel calls never create side panes.
- [x] T6 Exercise typed fixture history and public Xrm compatibility in the strict
  installed-package consumer. Preserve directly injected Panel implementations.

Fixture choices where documentation does not specify behavior: empty selection
returns undefined (upstream typings declare a non-null pane); closing the selected
pane clears selection and collapses the group. Duplicate live IDs and navigation
on a closed pane reject asynchronously. getAllPanes returns a snapshot.

Sources: Microsoft Learn sidePanes, createPane, AppSidePane and Xrm.Panel references
linked from #143. Panel is a preview API; keep its example labeled accordingly.

Evidence: before production edits, the focused sidePanes.mock.test.ts command
failed all 11 tests for the expected throwing stubs or undefined Xrm.Panel.
The strict consumer failed TS2305 for both new pane exports and TS2339 for panel
history. The identical commands pass after implementation. Expanded coverage
passes 14 lifecycle/history tests, including delayed navigation and callback
completion, exact argument identity and fixture isolation. The full build passes
730 tests in 89 suites, lint, source/test type checking and strict consumer checks.
CommonJS, declarations and AMD regenerate; the complete distribution check passes.
Re-read #143 and architecture, TypeScript style and verification guidance: state
stays in mocks, generator wiring is per initialisation, there are no runtime
dependencies, async work uses XrmPromiseMock, and injected Panel APIs are preserved.
The scoped additive support warrants a minor version bump.
The isolated packed install compiles and runs the strict consumer and checks all
155 embedded maps, deep imports and CommonJS/AMD loading. Additional installed
smoke checks exercise the full lifecycle, exact history and README example in
both module formats. No acceptance criterion remains unverified locally.
