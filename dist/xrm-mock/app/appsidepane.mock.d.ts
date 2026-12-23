/// <reference types="xrm" />
export declare class AppSidePaneMock implements Xrm.App.PaneObject {
    private onSelect?;
    private onClose?;
    paneId?: string;
    title?: string;
    canClose?: boolean;
    imageSrc?: string;
    hideHeader: boolean;
    width?: number;
    hidden?: boolean;
    alwaysRender?: boolean;
    keepBadgeOnSelect?: boolean;
    navigationCalls: {
        pageInput: Parameters<Xrm.App.PaneObject["navigate"]>[0];
        navigationOptions?: Parameters<Xrm.App.PaneObject["navigate"]>[1];
    }[];
    private closed;
    constructor(options?: Xrm.App.PaneOptions, onSelect?: (pane: AppSidePaneMock) => void, onClose?: (pane: AppSidePaneMock) => void);
    select(): void;
    close(): void;
    navigate(pageInput: Parameters<Xrm.App.PaneObject["navigate"]>[0], navigationOptions?: Parameters<Xrm.App.PaneObject["navigate"]>[1]): Xrm.Async.PromiseLike<void>;
}
