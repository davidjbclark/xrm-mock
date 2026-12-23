/// <reference types="xrm" />
import { MockResponse } from "../async/mockresponse";
export type DeviceCall = {
    [Method in keyof Xrm.Device]: {
        method: Method;
        args: Parameters<Xrm.Device[Method]>;
    };
}[keyof Xrm.Device];
export declare class DeviceMock implements Xrm.Device {
    readonly responses: {
        captureAudio: MockResponse<Xrm.Device.CaptureFileResponse>;
        captureImage: MockResponse<Xrm.Device.CaptureFileResponse>;
        captureVideo: MockResponse<Xrm.Device.CaptureFileResponse>;
        getBarcodeValue: MockResponse<string>;
        getCurrentPosition: MockResponse<Xrm.Device.GetCurrentPositionResponse>;
        pickFile: MockResponse<Xrm.Device.CaptureFileResponse[]>;
    };
    readonly calls: DeviceCall[];
    captureAudio(): Xrm.Async.PromiseLike<Xrm.Device.CaptureFileResponse>;
    captureImage(...args: Parameters<Xrm.Device["captureImage"]>): Xrm.Async.PromiseLike<Xrm.Device.CaptureFileResponse>;
    captureVideo(): Xrm.Async.PromiseLike<Xrm.Device.CaptureFileResponse>;
    getBarcodeValue(): Xrm.Async.PromiseLike<string>;
    getCurrentPosition(): Xrm.Async.PromiseLike<Xrm.Device.GetCurrentPositionResponse>;
    pickFile(...args: Parameters<Xrm.Device["pickFile"]>): Xrm.Async.PromiseLike<Xrm.Device.CaptureFileResponse[]>;
    private respond;
}
