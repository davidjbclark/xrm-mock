/// <reference types="xrm" />
import { AppSidePaneMock } from "./appsidepane.mock";
type SidePanes = Xrm.App["sidePanes"];
export declare class SidePanesMock implements SidePanes {
    state: number;
    private panes;
    private selectedPane;
    private nextId;
    createPane(paneOptions?: Xrm.App.PaneOptions): Xrm.Async.PromiseLike<AppSidePaneMock>;
    getAllPanes(): AppSidePaneMock[];
    getPane(panelId: string): AppSidePaneMock | undefined;
    getSelectedPane(): AppSidePaneMock;
}
export {};
