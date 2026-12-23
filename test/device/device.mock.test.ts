import { DeviceMock, XrmStaticMock } from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator";
import { XrmPromiseMock } from "../../src/xrm-mock/async/xrmpromise/xrmpromise.mock";

describe("Xrm.Device", () => {
    let device: DeviceMock;
    const file: Xrm.Device.CaptureFileResponse = {
        fileContent: "YXVkaW8=", fileName: "sample.wav", fileSize: 1, mimeType: "audio/wav",
    };
    const secondFile: Xrm.Device.CaptureFileResponse = {
        fileContent: "aW1hZ2U=", fileName: "sample.png", fileSize: 2, mimeType: "image/png",
    };
    const position: Xrm.Device.GetCurrentPositionResponse = {
        coords: { latitude: 51.5, longitude: -0.1, accuracy: 10, altitude: null, speed: null }, timestamp: 123,
    };
    const imageOptions: Xrm.Device.CaptureImageOptions = {
        allowEdit: true, height: 480, width: 640, quality: 80, preferFrontCamera: false,
    };
    const pickFileOptions: Xrm.Device.PickFileOptions = {
        accept: "image", allowMultipleFiles: true, maximumAllowedFileSize: 1024,
    };

    beforeEach(() => {
        device = XrmMockGenerator.initialise().Device as DeviceMock;
    });

    it.each([
        "captureAudio", "captureImage", "captureVideo", "getBarcodeValue", "getCurrentPosition", "pickFile",
    ] as const)("rejects an unconfigured %s asynchronously without accessing hardware", async (method) => {
        const operation: Xrm.Async.PromiseLike<unknown> = Xrm.Device[method]();
        expect(device.calls).toEqual([]);
        await expect(operation).rejects.toThrow(`No response configured for Xrm.Device.${method}.`);
        expect(device.calls).toEqual([{ method, args: [] }]);
    });

    it("returns all six supplied outcomes through Xrm.Device and records their exact settings", async () => {
        const files = [file, secondFile];
        device.responses.captureAudio.resolves(file);
        device.responses.captureImage.resolves(secondFile);
        device.responses.captureVideo.resolves(file);
        device.responses.getBarcodeValue.resolves("0123456789");
        device.responses.getCurrentPosition.resolves(position);
        device.responses.pickFile.resolves(files);

        expect(await Xrm.Device.captureAudio()).toBe(file);
        expect(await Xrm.Device.captureImage(imageOptions)).toBe(secondFile);
        expect(await Xrm.Device.captureVideo()).toBe(file);
        expect(await Xrm.Device.getBarcodeValue()).toBe("0123456789");
        expect(await Xrm.Device.getCurrentPosition()).toBe(position);
        expect(await Xrm.Device.pickFile(pickFileOptions)).toBe(files);
        expect(device.calls).toEqual([
            { method: "captureAudio", args: [] },
            { method: "captureImage", args: [imageOptions] },
            { method: "captureVideo", args: [] },
            { method: "getBarcodeValue", args: [] },
            { method: "getCurrentPosition", args: [] },
            { method: "pickFile", args: [pickFileOptions] },
        ]);
        expect(device.calls[1].args[0]).toBe(imageOptions);
        expect(device.calls[5].args[0]).toBe(pickFileOptions);
    });

    it.each([
        "captureAudio", "captureImage", "captureVideo", "getBarcodeValue", "getCurrentPosition", "pickFile",
    ] as const)("delivers configured %s denials to promise error callbacks and records them once", async (method) => {
        const denied = { errorCode: 1, message: "Permission denied" };
        device.responses[method].rejectsOnce(denied);
        const operation: Xrm.Async.PromiseLike<unknown> = Xrm.Device[method]();
        expect(device.calls).toEqual([]);
        const failure = jest.fn();
        await operation.then(undefined, failure);
        expect(failure).toHaveBeenCalledTimes(1);
        expect(failure).toHaveBeenCalledWith(denied);
        expect(device.calls).toEqual([{ method, args: [] }]);
    });

    it("reserves concurrent outcomes before later fixture changes and preserves Xrm promise callbacks", async () => {
        const denied = { errorCode: 2, message: "Scanner unavailable" };
        const response = device.responses.getBarcodeValue;
        response.resolvesOnce("first").rejectsOnce(denied).resolves("fallback");
        const first = Xrm.Device.getBarcodeValue();
        const second = Xrm.Device.getBarcodeValue();
        const third = Xrm.Device.getBarcodeValue();
        // Attach the rejection handler before any delayed completion.
        const rejected = expect(second).rejects.toBe(denied);
        response.resolves("changed");
        expect(device.calls).toEqual([]);
        const success = jest.fn(value => value);
        const finished = jest.fn();
        expect(await first.then(success).always(finished)).toBe("first");
        await rejected;
        expect(await third).toBe("fallback");
        expect(await Xrm.Device.getBarcodeValue()).toBe("changed");
        expect(success).toHaveBeenCalledWith("first");
        expect(finished).toHaveBeenCalledTimes(1);
        expect(device.calls).toHaveLength(4);
    });

    it("supports empty file selections, supplied cancellation errors and recovery", async () => {
        const cancelled = { errorCode: 3, message: "Capture cancelled" };
        device.responses.pickFile.resolvesOnce([]).resolves([file, secondFile]);
        device.responses.captureImage.rejectsOnce(cancelled).resolves(secondFile);
        expect(await Xrm.Device.pickFile()).toEqual([]);
        expect(await Xrm.Device.pickFile(pickFileOptions)).toEqual([file, secondFile]);
        const onFailure = jest.fn(() => secondFile);
        expect(await Xrm.Device.captureImage().fail(onFailure)).toBe(secondFile);
        expect(onFailure).toHaveBeenCalledWith(cancelled);
        expect(await Xrm.Device.captureImage(imageOptions)).toBe(secondFile);
        expect(device.calls).toHaveLength(4);
    });

    it("keeps responses and histories independent after reinitialisation, including pending calls", async () => {
        device.responses.captureAudio.resolves(file).resolvesOnce(secondFile);
        const pending = Xrm.Device.captureAudio();
        const next = XrmMockGenerator.initialise().Device as DeviceMock;
        expect(next.responses.captureAudio).not.toBe(device.responses.captureAudio);
        expect(next.calls).toEqual([]);
        await expect(Xrm.Device.captureAudio()).rejects.toThrow("No response configured for Xrm.Device.captureAudio.");
        expect(await pending).toBe(secondFile);
        expect(await device.captureAudio()).toBe(file);
        expect(device.calls).toHaveLength(2);
        expect(next.calls).toHaveLength(1);
        next.responses.captureAudio.resolves(secondFile);
        expect(await Xrm.Device.captureAudio()).toBe(secondFile);
        expect(await device.captureAudio()).toBe(file);
    });

    it("resets queued and persistent outcomes without erasing completed history", async () => {
        const response = device.responses.captureVideo;
        response.resolves(file).resolvesOnce(secondFile);
        expect(await Xrm.Device.captureVideo()).toBe(secondFile);
        response.rejectsOnce({ message: "Old error" });
        response.reset();
        await expect(Xrm.Device.captureVideo()).rejects.toThrow("No response configured for Xrm.Device.captureVideo.");
        response.resolves(secondFile);
        expect(await Xrm.Device.captureVideo()).toBe(secondFile);
        expect(device.calls).toHaveLength(3);
    });

    it("retains caller-supplied implementations and replaced method stubs", async () => {
        const stub = jest.fn(() => XrmPromiseMock.delay("stub barcode"));
        const supplied: Xrm.Device = {
            captureAudio: () => XrmPromiseMock.delay(file),
            captureImage: () => XrmPromiseMock.delay(secondFile),
            captureVideo: () => XrmPromiseMock.delay(file),
            getBarcodeValue: stub,
            getCurrentPosition: () => XrmPromiseMock.delay(position),
            pickFile: () => XrmPromiseMock.delay([file]),
        };
        const injected = new XrmStaticMock({ device: supplied });
        expect(injected.Device).toBe(supplied);
        expect(await injected.Device.getBarcodeValue()).toBe("stub barcode");
        device.getBarcodeValue = stub;
        expect(await Xrm.Device.getBarcodeValue()).toBe("stub barcode");
        expect(stub).toHaveBeenCalledTimes(2);
        expect(device.calls).toEqual([]);
    });
});
