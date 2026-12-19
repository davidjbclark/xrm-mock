import { StringAttributeMock } from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("formContext.data.entity.getDataXml", () => {
    let entity: Xrm.Entity;

    beforeEach(() => {
        XrmMockGenerator.initialise({ entity: { entityName: "account" } });
        entity = XrmMockGenerator.getFormContext().data.entity;
    });

    it("includes only pending table columns and preserves their dirty state", async () => {
        const data = XrmMockGenerator.getData();
        const name = XrmMockGenerator.Attribute.createString("name", "A");
        const phone = XrmMockGenerator.Attribute.createString("telephone1", "123");
        const count = XrmMockGenerator.Attribute.createNumber("count", 0);
        const draft = XrmMockGenerator.Attribute.createString("draft", "Original");
        const local = StringAttributeMock.create("local", "Original");
        data.attributes.push(local);
        local.setValue("Form only");
        expect(data.getIsDirty()).toBe(true);
        expect(entity.getIsDirty()).toBe(false);
        expect(entity.getDataXml()).toBe("<account></account>");

        count.setSubmitMode("always");
        draft.setSubmitMode("never");
        draft.setValue("Skip");
        name.setValue(`A & <B> "C" 'D'`);
        phone.setValue(null);
        expect(entity.getDataXml()).toBe(
            "<account><name>A &amp; &lt;B&gt; &quot;C&quot; &apos;D&apos;</name><telephone1 /><count>0</count></account>",
        );
        expect(name.getIsDirty()).toBe(true);
        expect(phone.getIsDirty()).toBe(true);
        expect(draft.getIsDirty()).toBe(true);

        name.setValue("A");
        expect(entity.getDataXml()).toBe("<account><telephone1 /><count>0</count></account>");
        const error = new Error("Offline");
        data.responses.save.rejectsOnce(error);
        await expect(data.save()).rejects.toBe(error);
        expect(entity.getDataXml()).toBe("<account><telephone1 /><count>0</count></account>");
        await data.save();
        expect(entity.getDataXml()).toBe("<account><count>0</count></account>");
        expect(draft.getValue()).toBe("Original");
    });

    it("commits only the values selected for submission when dirty flags are overridden", async () => {
        const data = XrmMockGenerator.getData();
        const name = XrmMockGenerator.Attribute.createString("name", "Original");
        const phone = XrmMockGenerator.Attribute.createString("phone", "123");
        name.setValue("Unsent");
        name.isDirty = false;
        phone.setSubmitMode("always");
        phone.setValue("456");
        phone.isDirty = false;
        expect(entity.getDataXml()).toBe("<account><phone>456</phone></account>");

        await data.save();
        expect(name.getValue()).toBe("Original");
        expect(data.getIsDirty()).toBe(false);
        await data.refresh(false);
        expect(name.getValue()).toBe("Original");
        expect(phone.getValue()).toBe("456");
        expect(data.getIsDirty()).toBe(false);
    });

    it("serializes dates, lookup references and party lists without losing values", () => {
        const contact = { id: "1", entityType: "contact" };
        const account = { id: "2", entityType: "account" };
        XrmMockGenerator.Attribute.createDate("start").setValue(new Date(0));
        XrmMockGenerator.Attribute.createLookup("parent").setValue([account]);
        XrmMockGenerator.Attribute.createLookup("to", []).setValue([contact, account]);
        XrmMockGenerator.Attribute.createBoolean("approved", true).setValue(false);
        expect(entity.getDataXml()).toBe([
            "<account><start>1970-01-01T00:00:00.000Z</start>",
            `<parent typename="account">2</parent>`,
            `<to><activityparty><partyid typename="contact">1</partyid></activityparty>`,
            `<activityparty><partyid typename="account">2</partyid></activityparty></to>`,
            "<approved>false</approved></account>",
        ].join(""));
    });
});
