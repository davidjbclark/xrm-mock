import { AppPropertiesMock } from "../../src/xrm-mock";

describe("Xrm.AppProperties", () => {
  let appProperties: AppPropertiesMock;

  beforeEach(() => {
    appProperties = new AppPropertiesMock({
      appId: "a",
      displayName: "b",
      uniqueName: "c",
      url: "d",
      webResourceId: "e",
      webResourceName: "f",
      welcomePageId: "g",
      welcomePageName: "h",
    });
  });

  it("should exist", () => {
    expect(appProperties).toBeDefined();
  });
});
