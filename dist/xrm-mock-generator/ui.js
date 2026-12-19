"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
Object.defineProperty(exports, "__esModule", { value: true });
var XrmMock = require("../xrm-mock/index");
var form_1 = require("./form");
var Ui = /** @class */ (function () {
    function Ui() {
    }
    Ui.createUi = function (components) {
        var _a;
        if (components === void 0) { components = {}; }
        if (components instanceof XrmMock.UiMock)
            return components;
        return new XrmMock.UiMock(__assign(__assign({}, components), { formSelector: (_a = components.formSelector) !== null && _a !== void 0 ? _a : new XrmMock.FormSelectorMock(new XrmMock.ItemCollectionMock([form_1.default.createBlankForm()])) }));
    };
    Ui.createLabelElement = function (label) {
        return new XrmMock.UiLabelElementMock(label);
    };
    Ui.createCanGetVisibleElement = function (isVisible) {
        return new XrmMock.UiCanGetVisibleElementMock(isVisible);
    };
    Ui.createStandardElement = function (labelElement, visibleElement) {
        return new XrmMock.UiStandardElementMock(labelElement, visibleElement);
    };
    return Ui;
}());
exports.default = Ui;
//# sourceMappingURL=ui.js.map