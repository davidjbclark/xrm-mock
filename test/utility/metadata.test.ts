import { UtilityMock } from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("Xrm.Utility metadata and actions", () => {
    let utility: UtilityMock;

    beforeEach(() => {
        utility = XrmMockGenerator.initialise().Utility as UtilityMock;
    });

    it("rejects unconfigured metadata asynchronously", async () => {
        await expect(Xrm.Utility.getEntityMetadata("account")).rejects.toThrow(
            "No response configured for Xrm.Utility.getEntityMetadata.");
    });

    it("rejects unconfigured transitions asynchronously", async () => {
        await expect(Xrm.Utility.getAllowedStatusTransitions("account", 0)).rejects.toThrow(
            "No response configured for Xrm.Utility.getAllowedStatusTransitions.");
    });

    it("rejects unconfigured actions asynchronously", async () => {
        await expect(Xrm.Utility.invokeProcessAction("new_Approve", {})).rejects.toThrow(
            "No response configured for Xrm.Utility.invokeProcessAction.");
    });

    it("exposes the main form descriptor entry point", () => {
        expect(utility).toHaveProperty("getEntityMainFormDescriptor", expect.any(Function));
    });
});
