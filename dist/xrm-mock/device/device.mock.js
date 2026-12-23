"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceMock = void 0;
var mockresponse_1 = require("../async/mockresponse");
var xrmpromise_mock_1 = require("../async/xrmpromise/xrmpromise.mock");
var DeviceMock = /** @class */ (function () {
    function DeviceMock() {
        this.responses = {
            captureAudio: new mockresponse_1.MockResponse(),
            captureImage: new mockresponse_1.MockResponse(),
            captureVideo: new mockresponse_1.MockResponse(),
            getBarcodeValue: new mockresponse_1.MockResponse(),
            getCurrentPosition: new mockresponse_1.MockResponse(),
            pickFile: new mockresponse_1.MockResponse(),
        };
        this.calls = [];
    }
    DeviceMock.prototype.captureAudio = function () {
        return this.respond(this.responses.captureAudio, { method: "captureAudio", args: [] });
    };
    DeviceMock.prototype.captureImage = function () {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return this.respond(this.responses.captureImage, { method: "captureImage", args: args });
    };
    DeviceMock.prototype.captureVideo = function () {
        return this.respond(this.responses.captureVideo, { method: "captureVideo", args: [] });
    };
    DeviceMock.prototype.getBarcodeValue = function () {
        return this.respond(this.responses.getBarcodeValue, { method: "getBarcodeValue", args: [] });
    };
    DeviceMock.prototype.getCurrentPosition = function () {
        return this.respond(this.responses.getCurrentPosition, { method: "getCurrentPosition", args: [] });
    };
    DeviceMock.prototype.pickFile = function () {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return this.respond(this.responses.pickFile, { method: "pickFile", args: args });
    };
    DeviceMock.prototype.respond = function (response, call) {
        var _this = this;
        var outcome = response.take();
        return xrmpromise_mock_1.XrmPromiseMock.delay(function () {
            _this.calls.push(call);
            if (!outcome) {
                throw new Error("No response configured for Xrm.Device.".concat(call.method, "."));
            }
            return outcome();
        });
    };
    return DeviceMock;
}());
exports.DeviceMock = DeviceMock;
//# sourceMappingURL=device.mock.js.map