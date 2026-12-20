"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WindowMock = void 0;
var WindowMock = /** @class */ (function () {
    function WindowMock(xrm) {
        this.Xrm = xrm;
    }
    WindowMock.prototype.GetGlobalContext = function () {
        var _a, _b, _c;
        return (_b = (_a = this.Xrm.Utility) === null || _a === void 0 ? void 0 : _a.getGlobalContext()) !== null && _b !== void 0 ? _b : (_c = this.Xrm.Page) === null || _c === void 0 ? void 0 : _c.context;
    };
    return WindowMock;
}());
exports.WindowMock = WindowMock;
//# sourceMappingURL=window.mock.js.map