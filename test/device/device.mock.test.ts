import { XrmMockGenerator } from "../../src";

describe("Xrm.Device", () => {
    beforeEach(() => {
        XrmMockGenerator.initialise();
    });

    it.each([
        "captureAudio", "captureImage", "captureVideo", "getBarcodeValue", "getCurrentPosition", "pickFile",
    ] as const)("rejects an unconfigured %s asynchronously without accessing hardware", async (method) => {
        const operation = Xrm.Device[method]();
        await expect(operation).rejects.toThrow(`No response configured for Xrm.Device.${method}.`);
    });
});
