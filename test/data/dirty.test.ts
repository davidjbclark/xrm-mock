import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("getIsDirty", () => {
    let data: Xrm.Data;

    beforeEach(() => {
        XrmMockGenerator.initialise();
        data = XrmMockGenerator.getFormContext().data;
    });

    function expectDirty(field: Xrm.Attributes.Attribute, dirty: boolean): void {
        expect(field.getIsDirty()).toBe(dirty);
        expect(data.entity.getIsDirty()).toBe(dirty);
        expect(data.getIsDirty()).toBe(dirty);
    }

    it("clears field, entity and form flags on revert and ignores same-value writes", () => {
        const name = XrmMockGenerator.Attribute.createString("name", "A");
        name.setValue("B");
        expectDirty(name, true);
        name.setValue("A");
        expectDirty(name, false);
        name.setValue("A");
        expectDirty(name, false);
    });

    it("respects an explicit dirty flag until the next edit or commit", async () => {
        const name = XrmMockGenerator.Attribute.createString({ name: "name", value: "A", isDirty: true });
        expectDirty(name, true);
        await data.save();
        expectDirty(name, false);
        name.isDirty = true;
        expectDirty(name, true);
        name.setValue("A");
        expectDirty(name, false);
    });

    it("keeps the public dirty flag when copying mock properties", () => {
        const name = XrmMockGenerator.Attribute.createString("name", "A");
        name.setValue("B");
        const edited = { ...name };
        name.setValue("A");
        expect(edited).toHaveProperty("isDirty", true);
        expect({ ...name }).toHaveProperty("isDirty", false);
    });

    it("moves the committed value only when a save succeeds", async () => {
        const name = XrmMockGenerator.Attribute.createString("name", "A");
        name.setValue("B");
        await data.save();
        expectDirty(name, false);

        name.setValue("A");
        expectDirty(name, true);
        const error = new Error("Offline");
        XrmMockGenerator.getData().responses.save.rejectsOnce(error);
        await expect(data.save()).rejects.toBe(error);
        expect(name.getValue()).toBe("A");
        expectDirty(name, true);
        name.setValue("B");
        expectDirty(name, false);
    });

    it("commits a synchronous entity save unless a handler cancels it", () => {
        const name = XrmMockGenerator.Attribute.createString("name", "A");
        name.setValue("B");
        data.entity.save();
        expectDirty(name, false);

        data.entity.addOnSave((context: Xrm.Events.SaveEventContext) => context.getEventArgs().preventDefault());
        name.setValue("C");
        data.entity.save();
        expectDirty(name, true);
        name.setValue("B");
        expectDirty(name, false);
    });

    it("compares dates by timestamp against a copy of the saved date", async () => {
        const date = XrmMockGenerator.Attribute.createDate("birthday", new Date(0));
        date.setValue(new Date(1000));
        expectDirty(date, true);
        await data.save();
        date.getValue().setTime(0);
        expectDirty(date, true);
        date.setValue(new Date(1000));
        expectDirty(date, false);
        date.getValue().setTime(2000);
        expectDirty(date, true);
        date.getValue().setTime(1000);
        expectDirty(date, false);
    });

    it("detects an in-place date edit after a mock was marked clean", () => {
        const date = XrmMockGenerator.Attribute.createDate("birthday", new Date(0));
        date.setValue(new Date(1000));
        date.isDirty = false;
        expectDirty(date, false);
        date.getValue().setTime(2000);
        expectDirty(date, true);
        date.getValue().setTime(0);
        expectDirty(date, false);
    });

    it("compares every lookup entry by value and treats an empty list as cleared", async () => {
        const first = { id: "1", entityType: "contact", name: "Jo" };
        const second = { id: "2", entityType: "contact", name: "Sam" };
        const to = XrmMockGenerator.Attribute.createLookup("to", [first, { ...second }]);
        to.getValue()[1].id = "3";
        expectDirty(to, true);
        to.setValue([{ ...first }, { ...second }]);
        expectDirty(to, false);
        to.getValue()[1].entityType = "account";
        expectDirty(to, true);
        to.setValue([first, second]);
        expectDirty(to, false);
        to.setValue([]);
        expectDirty(to, true);
        await data.save();
        to.setValue(null);
        expectDirty(to, false);
    });
});
