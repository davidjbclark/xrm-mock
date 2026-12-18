import { XrmMockGenerator } from "../../src/xrm-mock-generator/index";

describe("XrmMockGenerator.Control", () => {
  beforeEach(() => {
    XrmMockGenerator.initialise();
  });

  it("should create a grid control", () => {
    const contactsGrid = XrmMockGenerator.Control.createGrid("contacts");
    XrmMockGenerator.Control.createGrid({
        entityName: "account",
        name: "accounts",
    });
    expect(contactsGrid.getControlType()).toBe("subgrid");
    expect(Xrm.Page.getControl<Xrm.Controls.GridControl>("accounts").getEntityName()).toBe("account");
    expect(contactsGrid.getVisible()).toBe(true);
    contactsGrid.setVisible(false);
    expect(contactsGrid.getVisible()).toBe(false);
  });
});
