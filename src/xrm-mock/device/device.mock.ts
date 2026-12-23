import { MockResponse } from "../async/mockresponse";
import { XrmPromiseMock } from "../async/xrmpromise/xrmpromise.mock";

export type DeviceCall = {
  [Method in keyof Xrm.Device]: { method: Method; args: Parameters<Xrm.Device[Method]> };
}[keyof Xrm.Device];

export class DeviceMock implements Xrm.Device {
  public readonly responses = {
    captureAudio: new MockResponse<Xrm.Device.CaptureFileResponse>(),
    captureImage: new MockResponse<Xrm.Device.CaptureFileResponse>(),
    captureVideo: new MockResponse<Xrm.Device.CaptureFileResponse>(),
    getBarcodeValue: new MockResponse<string>(),
    getCurrentPosition: new MockResponse<Xrm.Device.GetCurrentPositionResponse>(),
    pickFile: new MockResponse<Xrm.Device.CaptureFileResponse[]>(),
  };
  public readonly calls: DeviceCall[] = [];

  public captureAudio(): Xrm.Async.PromiseLike<Xrm.Device.CaptureFileResponse> {
    return this.respond(this.responses.captureAudio, { method: "captureAudio", args: [] });
  }

  public captureImage(...args: Parameters<Xrm.Device["captureImage"]>): Xrm.Async.PromiseLike<Xrm.Device.CaptureFileResponse> {
    return this.respond(this.responses.captureImage, { method: "captureImage", args });
  }

  public captureVideo(): Xrm.Async.PromiseLike<Xrm.Device.CaptureFileResponse> {
    return this.respond(this.responses.captureVideo, { method: "captureVideo", args: [] });
  }

  public getBarcodeValue(): Xrm.Async.PromiseLike<string> {
    return this.respond(this.responses.getBarcodeValue, { method: "getBarcodeValue", args: [] });
  }

  public getCurrentPosition(): Xrm.Async.PromiseLike<Xrm.Device.GetCurrentPositionResponse> {
    return this.respond(this.responses.getCurrentPosition, { method: "getCurrentPosition", args: [] });
  }

  public pickFile(...args: Parameters<Xrm.Device["pickFile"]>): Xrm.Async.PromiseLike<Xrm.Device.CaptureFileResponse[]> {
    return this.respond(this.responses.pickFile, { method: "pickFile", args });
  }

  private respond<T>(response: MockResponse<T>, call: DeviceCall): Xrm.Async.PromiseLike<T> {
    const outcome = response.take();
    return XrmPromiseMock.delay(() => {
      this.calls.push(call);
      if (!outcome) {
        throw new Error(`No response configured for Xrm.Device.${call.method}.`);
      }
      return outcome();
    });
  }
}
