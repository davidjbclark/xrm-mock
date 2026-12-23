import { XrmMockGenerator } from "../../src/xrm-mock-generator";
import { UiMock } from "../../src/xrm-mock/ui/ui.mock";

describe("XrmMockGenerator.getFormNotifications", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("lists active notifications newest first and ignores duplicate IDs", () => {
        const ui = XrmMockGenerator.getFormContext().ui;
        expect(XrmMockGenerator.getFormNotifications()).toEqual([]);
        expect(ui.setFormNotification("Check the address", "WARNING", "address")).toBe(true);
        expect(ui.setFormNotification("Saved", "INFO", "status")).toBe(true);
        expect(ui.setFormNotification("Duplicate", "ERROR", "address")).toBe(false);
        expect(XrmMockGenerator.getFormNotifications()).toEqual([
            { message: "Saved", level: "INFO", uniqueId: "status" },
            { message: "Check the address", level: "WARNING", uniqueId: "address" },
        ]);
        expect((ui as UiMock).formNotifications).toEqual(XrmMockGenerator.getFormNotifications());
    });

    it("preserves older notifications when clearing the newest and prepends later messages", () => {
        const ui = XrmMockGenerator.getFormContext().ui;
        ui.setFormNotification("Info", "INFO", "info");
        ui.setFormNotification("Urgent", "ERROR", "urgent");
        expect(ui.clearFormNotification("urgent")).toBe(true);
        expect(ui.clearFormNotification("urgent")).toBe(false);
        expect(XrmMockGenerator.getFormNotifications()).toEqual([
            { message: "Info", level: "INFO", uniqueId: "info" },
        ]);

        ui.setFormNotification("New warning", "WARNING", "warning");
        expect(XrmMockGenerator.getFormNotifications()).toEqual([
            { message: "New warning", level: "WARNING", uniqueId: "warning" },
            { message: "Info", level: "INFO", uniqueId: "info" },
        ]);
        expect((ui as UiMock).formNotifications).toEqual(XrmMockGenerator.getFormNotifications());
    });

    it("isolates snapshots from changes to the form and vice versa", () => {
        Xrm.Page.ui.setFormNotification("Required", "ERROR", "name");
        Xrm.Page.ui.setFormNotification("Saved", "INFO", "status");
        const snapshot = XrmMockGenerator.getFormNotifications();
        snapshot[0].message = "Edited";
        Xrm.Page.ui.clearFormNotification("name");
        expect(snapshot).toHaveLength(2);
        expect(XrmMockGenerator.getFormNotifications()).toEqual([
            { message: "Saved", level: "INFO", uniqueId: "status" },
        ]);
        XrmMockGenerator.initialise();
        expect(XrmMockGenerator.getFormNotifications()).toEqual([]);
    });
});
