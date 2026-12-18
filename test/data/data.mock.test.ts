import { DataMock, EntityMock } from "../../src/xrm-mock";

describe("Xrm.Data Mock", () => {
    let dataMock: DataMock;

    beforeEach(() => {
        dataMock = new DataMock(new EntityMock());
    });

    it("should initialise", () => {
        expect(dataMock).toBeDefined();
    });

    it("starts without load handlers", () => {
        expect(dataMock.loadEventHandlers.length).toBe(0);
    });
});
