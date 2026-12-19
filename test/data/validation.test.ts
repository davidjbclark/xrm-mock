import { StringAttributeMock } from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("form validation", () => {
    beforeEach(() => {
        XrmMockGenerator.initialise();
    });

    it("propagates explicit column validity without editing the value or clearing control errors", async () => {
        const { data } = XrmMockGenerator.getFormContext();
        const name = XrmMockGenerator.Attribute.createString("name", "Contoso");
        const control = name.controls.get(0);
        name.setIsValid(false, "Name already in use");

        expect(name.isValid()).toBe(false);
        expect(data.entity.isValid()).toBe(false);
        expect(data.isValid()).toBe(false);
        await expect(data.save()).rejects.toThrow(/invalid.*Name already in use/i);
        expect(name.getValue()).toBe("Contoso");
        expect(data.getIsDirty()).toBe(false);

        control.setNotification("Check spelling", "spelling");
        name.setIsValid(true);
        expect(name.isValid()).toBe(false);
        await expect(data.save()).rejects.not.toThrow("Name already in use");
        control.clearNotification("spelling");
        expect(name.isValid()).toBe(true);
        expect(data.entity.isValid()).toBe(true);
        expect(data.isValid()).toBe(true);
        await data.save();
    });

    it("checks non-table attributes only at form level and preserves both edits on rejection", async () => {
        const data = XrmMockGenerator.getData();
        const name = XrmMockGenerator.Attribute.createString("name", "Before");
        const note = new StringAttributeMock({ name: "note" });
        data.attributes.push(note);
        name.setValue("After");
        note.setValue("Draft");
        note.setIsValid(false);

        expect(data.entity.isValid()).toBe(true);
        expect(data.isValid()).toBe(false);
        await expect(data.save()).rejects.toThrow(/invalid/i);
        expect(name.getIsDirty()).toBe(true);
        expect(note.getIsDirty()).toBe(true);

        note.setIsValid(true);
        expect(data.isValid()).toBe(true);
        await data.save();
        expect(data.getIsDirty()).toBe(false);
    });

    it("requires a value only while a bound control is visible and enabled", async () => {
        const { data } = XrmMockGenerator.getFormContext();
        const name = XrmMockGenerator.Attribute.createString(
            { name: "name", requiredLevel: "required" }, [{ name: "name" }, { name: "header_name" }]);
        const body = name.controls.get("name");
        const header = name.controls.get("header_name");
        body.setVisible(false);

        await expect(data.save()).rejects.toThrow(/invalid/i);
        expect(name.isValid()).toBe(false);
        header.setDisabled(true);
        expect(name.isValid()).toBe(true);
        await data.save();

        body.setVisible(true);
        name.setValue("");
        expect(data.entity.isValid()).toBe(false);
        await expect(data.save()).rejects.toThrow(/invalid/i);
        expect(name.getIsDirty()).toBe(true);
        name.setValue("Contoso");
        expect(data.isValid()).toBe(true);
        await data.save();
        expect(name.getIsDirty()).toBe(false);
    });

    it("rejects seeded text exceeding the column limit and keeps explicit validation independent", async () => {
        const data = XrmMockGenerator.getData();
        const code = XrmMockGenerator.Attribute.createString({ name: "code", maxLength: 3, value: "ABCD" });

        expect(code.isValid()).toBe(false);
        await expect(data.save()).rejects.toThrow(/invalid/i);
        code.setIsValid(false, "Unknown code");
        code.setValue("ABC");
        expect(data.entity.isValid()).toBe(false);
        code.setIsValid(true);
        await data.save();
        expect(code.getValue()).toBe("ABC");
        expect(code.getIsDirty()).toBe(false);
    });

    it("checks both numeric bounds on seeded values and accepts the limits on retry", async () => {
        const data = XrmMockGenerator.getData();
        const low = XrmMockGenerator.Attribute.createNumber({ name: "low", min: 0, value: -1 });
        const high = XrmMockGenerator.Attribute.createNumber({ name: "high", max: 10, value: 11 });

        expect([low.isValid(), high.isValid()]).toEqual([false, false]);
        await expect(data.save()).rejects.toThrow(/invalid/i);
        low.setValue(0);
        expect(data.entity.isValid()).toBe(false);
        high.setValue(10);
        expect(data.isValid()).toBe(true);
        await data.save();
        expect(data.getIsDirty()).toBe(false);
    });

    it("accepts zero and false as required values but rejects an empty lookup", async () => {
        const { data } = XrmMockGenerator.getFormContext();
        const amount = XrmMockGenerator.Attribute.createNumber("amount", 0);
        const approved = XrmMockGenerator.Attribute.createBoolean("approved", false);
        const contact = XrmMockGenerator.Attribute.createLookup("contact", []);
        amount.setRequiredLevel("required");
        approved.setRequiredLevel("required");
        contact.setRequiredLevel("required");

        expect(amount.isValid()).toBe(true);
        expect(approved.isValid()).toBe(true);
        expect(contact.isValid()).toBe(false);
        contact.setRequiredLevel("recommended");
        await data.save();
    });

    it("blocks saving until the last error is cleared and keeps the recommendation actionable", async () => {
        const { data } = XrmMockGenerator.getFormContext();
        const name = XrmMockGenerator.Attribute.createString("name", "Contoso");
        const control = name.controls.get(0);
        const apply = jest.fn();
        control.addNotification({
            messages: ["Consider a shorter name"], notificationLevel: "RECOMMENDATION",
            uniqueId: "suggestion", actions: [{ actions: [apply] }],
        });
        control.addNotification({ messages: ["Duplicate name"], notificationLevel: "ERROR", uniqueId: "duplicate" });
        control.setNotification("Check name", "invalid");
        control.setNotification("Invalid name", "invalid");

        expect(control.clearNotification("invalid")).toBe(true);
        expect(control.getNotifications().map(item => item.uniqueId)).toEqual(["suggestion", "duplicate"]);
        await expect(data.save()).rejects.toThrow(/invalid/i);
        expect(control.clearNotification("duplicate")).toBe(true);
        await data.save();
        expect(apply).not.toHaveBeenCalled();
        expect(control.applyNotification()).toBe(true);
        expect(apply).toHaveBeenCalledTimes(1);
    });

    it("checks an async OnSave error before refresh and leaves the next server response queued", async () => {
        const data = XrmMockGenerator.getData();
        const name = XrmMockGenerator.Attribute.createString("name", "Before");
        const error = new Error("Server unavailable");
        const post = jest.fn();
        const load = jest.fn();
        const invalidate = async () => {
            await Promise.resolve();
            name.setIsValid(false);
        };
        data.entity.addOnSave(invalidate);
        data.entity.addOnPostSave(post);
        data.addOnLoad(load);
        data.responses.save.rejectsOnce(error);
        name.setValue("After");

        await expect(data.refresh(true)).rejects.toThrow(/invalid/i);
        expect(name.getValue()).toBe("After");
        expect(data.getIsDirty()).toBe(true);
        expect(post).not.toHaveBeenCalled();
        expect(load).not.toHaveBeenCalled();

        data.entity.removeOnSave(invalidate);
        name.setIsValid(true);
        await expect(data.save()).rejects.toBe(error);
        expect(data.saveCalls).toHaveLength(2);
        await data.refresh(false);
        expect(name.getValue()).toBe("Before");
    });

    it("skips legacy PostSave while the entity is invalid", () => {
        const { entity } = XrmMockGenerator.getFormContext().data;
        const name = XrmMockGenerator.Attribute.createString("name");
        const post = jest.fn();
        entity.addOnPostSave(post);
        name.setRequiredLevel("required");

        entity.save();
        expect(post).not.toHaveBeenCalled();
        name.setValue("Contoso");
        entity.save();
        expect(post).toHaveBeenCalledTimes(1);
    });

    it("checks non-table errors on a legacy save without changing entity validity", () => {
        const data = XrmMockGenerator.getData();
        const note = new StringAttributeMock({ name: "note" });
        data.attributes.push(note);
        const post = jest.fn();
        data.entity.addOnPostSave(post);
        note.setIsValid(false, "Check the note");

        expect(data.entity.isValid()).toBe(true);
        expect(data.isValid()).toBe(false);
        data.entity.save();
        expect(post).not.toHaveBeenCalled();

        note.setIsValid(true);
        data.entity.save();
        expect(post).toHaveBeenCalledTimes(1);
    });

    it("keeps legacy OnSave validation on the original form after reinitialisation", () => {
        const original = XrmMockGenerator.getFormContext();
        const name = XrmMockGenerator.Attribute.createString("name", "First");
        const post = jest.fn();
        original.data.entity.addOnSave((event: Xrm.Events.SaveEventContext) => {
            event.getFormContext().getAttribute("name").setIsValid(false, "Check the first name");
        });
        original.data.entity.addOnPostSave(post);
        XrmMockGenerator.initialise();
        const other = XrmMockGenerator.Attribute.createString("name", "Second");

        original.data.entity.save();

        expect(name.isValid()).toBe(false);
        expect(other.isValid()).toBe(true);
        expect(post).not.toHaveBeenCalled();
    });

    it("rejects a control error and saves the same edit after clearing it", async () => {
        const form = XrmMockGenerator.getFormContext();
        const name = XrmMockGenerator.Attribute.createString("name", "Before");
        const control = form.getControl<Xrm.Controls.StringControl>("name");
        const post = jest.fn();
        const load = jest.fn();
        form.data.entity.addOnPostSave(post);
        form.data.addOnLoad(load);
        name.setValue("Contoso");
        control.setNotification("Invalid name", "name-error");

        await expect(form.data.save()).rejects.toThrow(/invalid/i);
        expect(name.getValue()).toBe("Contoso");
        expect(name.getIsDirty()).toBe(true);
        expect(post).not.toHaveBeenCalled();
        expect(load).not.toHaveBeenCalled();

        expect(control.clearNotification("name-error")).toBe(true);
        await form.data.save();
        expect(name.getIsDirty()).toBe(false);
        expect(post).toHaveBeenCalledTimes(1);
        expect(load).toHaveBeenCalledTimes(1);
    });
});
