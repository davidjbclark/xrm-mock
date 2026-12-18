import { UtilityMock } from "../../src/xrm-mock/utility/utility.mock";

describe("Xrm.Utility Mock", () => {
    let utility: UtilityMock;

    beforeEach(() => {
        utility = new UtilityMock();
    });

    it("should exist", () => {
        expect(utility).toBeDefined();
    });

    afterEach(() => {
        Reflect.deleteProperty(globalThis, "alert");
        Reflect.deleteProperty(globalThis, "confirm");
    });

    it("should alert", () => {
        const alert = jest.fn();
        Object.assign(globalThis, { alert });
        utility.alertDialog("Are you sure?", () => true);
        expect(alert).toHaveBeenCalledWith("Are you sure?");
    });

    it.each([true, false])("dispatches only the matching callback when confirm returns %s", (answer) => {
        const yes = jest.fn();
        const no = jest.fn();
        const confirm = jest.fn(() => answer);
        Object.assign(globalThis, { confirm });
        utility.confirmDialog("Are you sure?", yes, no);
        expect(confirm).toHaveBeenCalledWith("Are you sure?");
        expect(answer ? yes : no).toHaveBeenCalledTimes(1);
        expect(answer ? no : yes).not.toHaveBeenCalled();
    });
});
