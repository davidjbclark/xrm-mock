import { XrmPromiseMock } from "../async/xrmpromise/xrmpromise.mock";
import { AppSidePaneMock } from "./appsidepane.mock";

type SidePanes = Xrm.App["sidePanes"];

export class SidePanesMock implements SidePanes {
  public state = 0;
  private panes: AppSidePaneMock[] = [];
  private selectedPane: AppSidePaneMock;
  private nextId = 0;

  public createPane(paneOptions: Xrm.App.PaneOptions = {}): Xrm.Async.PromiseLike<AppSidePaneMock> {
    return XrmPromiseMock.delay(() => {
      let paneId = paneOptions.paneId;
      if (paneId === undefined) {
        do {
          paneId = "xrm-mock-pane-" + ++this.nextId;
        } while (this.getPane(paneId));
      }
      if (this.getPane(paneId)) {
        throw new Error("Side pane '" + paneId + "' already exists.");
      }
      const pane = new AppSidePaneMock({ ...paneOptions, paneId }, selected => {
        if (this.panes.indexOf(selected) < 0) return;
        this.selectedPane = selected;
        this.state = 1;
      }, closed => {
        this.panes = this.panes.filter(current => current !== closed);
        if (this.selectedPane === closed) {
          this.selectedPane = undefined;
          this.state = 0;
        }
      });
      this.panes.push(pane);
      if (paneOptions.isSelected !== false) pane.select();
      return pane;
    });
  }

  public getAllPanes(): AppSidePaneMock[] {
    return this.panes.slice();
  }

  public getPane(panelId: string): AppSidePaneMock | undefined {
    return this.panes.find(pane => pane.paneId === panelId);
  }

  // Preserve the upstream signature; an empty collection has no selected pane at runtime.
  public getSelectedPane(): AppSidePaneMock {
    return this.selectedPane;
  }
}
