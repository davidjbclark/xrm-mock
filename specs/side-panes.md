# Side panes (#143)

Scope: model the in-memory Xrm.App.sidePanes lifecycle and separately record the
preview Xrm.Panel.loadPanel API. No browser, rendering or network activity.
The automation authorizes implementation through release.

Ownership: SidePanesMock owns its collection, selection and expansion state;
AppSidePaneMock owns supplied options and navigation inputs. PanelMock owns its
load history. The generator connects a new PanelMock on each initialisation.

Examples and checks:
- [ ] T1 Given empty panes, unknown lookup and selection are undefined and state is 0.
- [ ] T2 Creating a pane resolves supplied options and stable identity; omitted IDs
  are unique within the collection. Default creation selects and expands.
- [ ] T3 Creating a background pane preserves selection and collapsed state;
  selecting it expands. A second command reuses the same object, navigates twice,
  and closes it without removing another pane. Record exact navigation inputs.
- [ ] T4 Closing is idempotent. Closed references cannot select or remove a newer
  pane with the same ID. Duplicate live IDs reject without replacing a pane.
- [ ] T5 A fresh initialisation has independent panes and Panel history; retained
  objects keep their original owner. Panel calls never create side panes.
- [ ] T6 Exercise typed fixture history and public Xrm compatibility in the strict
  installed-package consumer. Preserve directly injected Panel implementations.

Fixture choices where documentation does not specify behavior: empty selection
returns undefined (upstream typings declare a non-null pane); closing the selected
pane clears selection and collapses the group. Duplicate live IDs and navigation
on a closed pane reject asynchronously. getAllPanes returns a snapshot.

Sources: Microsoft Learn sidePanes, createPane, AppSidePane and Xrm.Panel references
linked from #143. Panel is a preview API; keep its example labeled accordingly.
