import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("XrmMockGenerator.getFormNotifications", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("lists active notifications in insertion order and ignores duplicate IDs", () => {
        const ui = XrmMockGenerator.getFormContext().ui;
        expect(XrmMockGenerator.getFormNotifications()).toEqual([]);
        ui.setFormNotification("Check the address", "WARNING", "address");
        ui.setFormNotification("Saved", "INFO", "status");
        expect(ui.setFormNotification("Duplicate", "ERROR", "address")).toBe(false);
        expect(XrmMockGenerator.getFormNotifications()).toEqual([
            { message: "Check the address", level: "WARNING", uniqueId: "address" },
            { message: "Saved", level: "INFO", uniqueId: "status" },
        ]);
    });

    it("isolates snapshots from changes to the form and vice versa", () => {
        Xrm.Page.ui.setFormNotification("Required", "ERROR", "name");
        Xrm.Page.ui.setFormNotification("Saved", "INFO", "status");
        const snapshot = XrmMockGenerator.getFormNotifications();
        snapshot[1].message = "Edited";
        Xrm.Page.ui.clearFormNotification("name");
        expect(snapshot).toHaveLength(2);
        expect(XrmMockGenerator.getFormNotifications()).toEqual([
            { message: "Saved", level: "INFO", uniqueId: "status" },
        ]);
        XrmMockGenerator.initialise();
        expect(XrmMockGenerator.getFormNotifications()).toEqual([]);
    });
});
