import * as XrmMock from "../xrm-mock/index";
import Form from "./form";

export default class Ui {
  public static createUi(components: XrmMock.IUiComponents = {}): XrmMock.UiMock {
    if (components instanceof XrmMock.UiMock) return components;
    return new XrmMock.UiMock({
      ...components,
      formSelector: components.formSelector ??
        new XrmMock.FormSelectorMock(new XrmMock.ItemCollectionMock([Form.createBlankForm()])),
    });
  }

  public static createLabelElement(label: string): XrmMock.UiLabelElementMock {
    return new XrmMock.UiLabelElementMock(label);
  }

  public static createCanGetVisibleElement(isVisible: boolean): XrmMock.UiCanGetVisibleElementMock {
    return new XrmMock.UiCanGetVisibleElementMock(isVisible);
  }

  public static createStandardElement(labelElement: Xrm.Page.UiLabelElement,
                                      visibleElement: Xrm.Page.UiCanGetVisibleElement) {
    return new XrmMock.UiStandardElementMock(labelElement, visibleElement);
  }
}
