import { UiKeyPressableMock } from "../../../src/xrm-mock/controls/uikeypressable/uikeypressable.mock";

describe("Xrm.Controls.UiKeyPressable Mock", () => {
  let handler1: jest.Mock<any>;
  let handler2: jest.Mock<any>;
  let uiKeyPressable: UiKeyPressableMock;

  beforeEach(() => {
    handler1 = jest.fn();
    handler2 = jest.fn();
    uiKeyPressable = new UiKeyPressableMock([handler1, handler2]);
  });

  it("should exist", () => {
    expect(uiKeyPressable).toBeDefined();
  });

  it("should add an onKeyPress handler", () => {
    const handler3 = jest.fn();
    uiKeyPressable.addOnKeyPress(handler3);
    expect(uiKeyPressable.keyPressHandlers.length).toBe(3);
  });

  it("should fire all handlers on key press", () => {
    uiKeyPressable.fireOnKeyPress();
    expect(handler1).toHaveBeenCalled();
    expect(handler2).toHaveBeenCalled();
  });

  it("fires later OnKeyPress handlers after removing the first", () => {
    uiKeyPressable.removeOnKeyPress(handler1);
    uiKeyPressable.fireOnKeyPress();

    expect(handler1).not.toHaveBeenCalled();
    expect(handler2).toHaveBeenCalledTimes(1);
  });

  it("keeps other OnKeyPress handlers when removing an unknown or already removed handler", () => {
    uiKeyPressable.removeOnKeyPress(handler2);
    uiKeyPressable.removeOnKeyPress(handler2);
    uiKeyPressable.removeOnKeyPress(() => {});
    uiKeyPressable.fireOnKeyPress();

    expect(uiKeyPressable.keyPressHandlers.length).toBe(1);
    expect(handler1).toHaveBeenCalledTimes(1);
    expect(handler2).not.toHaveBeenCalled();
  });
});
