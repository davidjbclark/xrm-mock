"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UiKeyPressableMock = void 0;
var array_helper_1 = require("../../../xrm-mock-generator/helpers/array.helper");
var UiKeyPressableMock = /** @class */ (function () {
    function UiKeyPressableMock(keyPressHandlers) {
        this.keyPressHandlers = keyPressHandlers;
        this.keyPressHandlers = keyPressHandlers || [];
    }
    UiKeyPressableMock.prototype.addOnKeyPress = function (handler) {
        this.keyPressHandlers.push(handler);
    };
    UiKeyPressableMock.prototype.fireOnKeyPress = function (eventContext) {
        this.keyPressHandlers.forEach(function (k) {
            k(eventContext);
        });
    };
    UiKeyPressableMock.prototype.removeOnKeyPress = function (handler) {
        (0, array_helper_1.removeHandler)(this.keyPressHandlers, handler);
    };
    return UiKeyPressableMock;
}());
exports.UiKeyPressableMock = UiKeyPressableMock;
//# sourceMappingURL=uikeypressable.mock.js.map