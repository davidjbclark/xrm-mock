export class PanelMock implements Xrm.Panel {
  public loadPanelCalls: { url: string; title: string }[] = [];

  public loadPanel(url: string, title: string): void {
    this.loadPanelCalls.push({ url, title });
  }
}
