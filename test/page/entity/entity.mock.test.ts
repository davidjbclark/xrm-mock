import {
    AttributeMock,
    EntityMock,
    ItemCollectionMock,
    StringAttributeMock,
} from "../../../src/xrm-mock";

describe("Xrm.Entity Mock", () => {
    const id = "{0}";
    const entityName = "contact"
    let lastName: StringAttributeMock;
    let entityMock: EntityMock;

    beforeEach(() => {
        lastName = StringAttributeMock.create("lastname", "Bloggs");
        const attributes = new ItemCollectionMock<Xrm.Attributes.Attribute>([
            new AttributeMock({ name: "firstname", value: "Joe" }),
            new AttributeMock({ name: "description", value: "" }),
            lastName,
        ]);
        entityMock = new EntityMock({ id, entityName, attributes });
    });

    it("should exist", () => {
        expect(entityMock).toBeDefined();
    });

    it("should not be dirty", () => {
        expect(entityMock.attributes.getLength()).toBe(3);
        expect(entityMock.getIsDirty()).toBe(false);
    });

    it("should be dirty when an attribute value changes", () => {
        expect(entityMock.getIsDirty()).toBe(false);
        lastName.setValue("Lasty");
        expect(lastName.getValue()).toBe("Lasty");
        expect(lastName.getIsDirty()).toBe(true);
        expect(entityMock.getIsDirty()).toBe(true);
    });

    it("serializes a lookup on a directly constructed AttributeMock", () => {
        entityMock.attributes.push(new AttributeMock({
            attributeType: "lookup",
            name: "parentcustomerid",
            submitMode: "always",
            value: [{ entityType: "account", id: "1" }],
        }));
        expect(entityMock.getDataXml()).toBe(
            `<contact><parentcustomerid typename="account">1</parentcustomerid></contact>`,
        );
        expect(entityMock.getIsDirty()).toBe(false);
    });

    it("should get an id of 0", () => {
        expect(entityMock.getId()).toBe(id);
    });

    it("should get an entityName of contact", () => {
        expect(entityMock.getEntityName()).toBe(entityName);
    });

    it("should add and execute onSave event", () => {
        let depth: number = -1;

        function onSave(context: Xrm.Events.SaveEventContext) {
            depth = context.getDepth();
        }

        entityMock.addOnSave(onSave);

        expect(entityMock.saveEventHandlers.length).toBe(1);

        entityMock.save();

        expect(depth).toBe(0);
    });

    it("should remove an onSave event", () => {
        const onSave = jest.fn();

        entityMock.addOnSave(onSave);
        entityMock.removeOnSave(onSave);

        expect(entityMock.saveEventHandlers.length).toBe(0);
    });
});
