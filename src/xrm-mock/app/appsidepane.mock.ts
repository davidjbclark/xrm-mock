import { XrmPromiseMock } from "../async/xrmpromise/xrmpromise.mock";

export class AppSidePaneMock implements Xrm.App.PaneObject {
  public paneId?: string;
  public title?: string;
  public canClose?: boolean;
  public imageSrc?: string;
  public hideHeader: boolean;
  public width?: number;
  public hidden?: boolean;
  public alwaysRender?: boolean;
  public keepBadgeOnSelect?: boolean;
  public navigationCalls: {
    pageInput: Parameters<Xrm.App.PaneObject["navigate"]>[0];
    navigationOptions?: Parameters<Xrm.App.PaneObject["navigate"]>[1];
  }[] = [];
  private closed = false;

  constructor(options: Xrm.App.PaneOptions = {},
              private onSelect?: (pane: AppSidePaneMock) => void,
              private onClose?: (pane: AppSidePaneMock) => void) {
    this.paneId = options.paneId;
    this.title = options.title;
    this.canClose = options.canClose;
    this.imageSrc = options.imageSrc;
    this.hideHeader = options.hideHeader ?? false;
    this.width = options.width;
    this.hidden = options.hidden;
    this.alwaysRender = options.alwaysRender;
    this.keepBadgeOnSelect = options.keepBadgeOnSelect;
  }

  public select(): void {
    if (!this.closed) this.onSelect?.(this);
  }

  public close(): void {
    if (this.closed) return;
    this.closed = true;
    this.onClose?.(this);
  }

  public navigate(pageInput: Parameters<Xrm.App.PaneObject["navigate"]>[0],
                  navigationOptions?: Parameters<Xrm.App.PaneObject["navigate"]>[1]): Xrm.Async.PromiseLike<void> {
    return XrmPromiseMock.delayVoid(() => {
      if (this.closed) throw new Error("Cannot navigate a closed side pane.");
      this.navigationCalls.push({ pageInput, navigationOptions });
    });
  }
}
