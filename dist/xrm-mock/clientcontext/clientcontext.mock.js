"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientContextMock = void 0;
var ClientContextMock = /** @class */ (function () {
    function ClientContextMock(client, clientState, components) {
        if (components === void 0) { components = {}; }
        var _a;
        this.client = client;
        this.clientState = clientState;
        this.formFactor = (_a = components.formFactor) !== null && _a !== void 0 ? _a : (client === "Mobile" ? 2 : 1);
        this.networkAvailable = components.networkAvailable;
    }
    ClientContextMock.prototype.getClient = function () {
        return this.client;
    };
    ClientContextMock.prototype.getClientState = function () {
        return this.clientState;
    };
    ClientContextMock.prototype.getFormFactor = function () {
        return this.formFactor;
    };
    ClientContextMock.prototype.isOffline = function () {
        return this.clientState === "Offline";
    };
    ClientContextMock.prototype.isNetworkAvailable = function () {
        var _a;
        return (_a = this.networkAvailable) !== null && _a !== void 0 ? _a : !this.isOffline();
    };
    return ClientContextMock;
}());
exports.ClientContextMock = ClientContextMock;
//# sourceMappingURL=clientcontext.mock.js.map