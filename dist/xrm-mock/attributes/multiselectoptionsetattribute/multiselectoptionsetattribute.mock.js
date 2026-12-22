"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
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
exports.MultiSelectOptionSetAttributeMock = void 0;
var optionsetvalue_mock_1 = require("../../optionsetvalue/optionsetvalue.mock");
var attribute_mock_1 = require("../attribute/attribute.mock");
var MultiSelectOptionSetAttributeMock = /** @class */ (function (_super) {
    __extends(MultiSelectOptionSetAttributeMock, _super);
    function MultiSelectOptionSetAttributeMock(components) {
        var _this = this;
        var _a, _b, _c, _d;
        var value = (_b = (_a = components.value) === null || _a === void 0 ? void 0 : _a.slice()) !== null && _b !== void 0 ? _b : null;
        _this = _super.call(this, __assign(__assign({}, components), { attributeType: "multiselectoptionset", format: (_c = components.format) !== null && _c !== void 0 ? _c : "language", value: value })) || this;
        var initial = "initialValue" in components ? components.initialValue : value;
        _this.initialValue = (_d = initial === null || initial === void 0 ? void 0 : initial.slice()) !== null && _d !== void 0 ? _d : null;
        _this.options = components.options
            ? components.options.map(function (option) { return new optionsetvalue_mock_1.OptionSetValueMock(option.text, option.value); })
            : (value !== null && value !== void 0 ? value : []).map(function (item) { return new optionsetvalue_mock_1.OptionSetValueMock(String(item), item); });
        return _this;
    }
    MultiSelectOptionSetAttributeMock.prototype.getAttributeType = function () {
        return "multiselectoptionset";
    };
    MultiSelectOptionSetAttributeMock.prototype.getFormat = function () {
        return _super.prototype.getFormat.call(this);
    };
    MultiSelectOptionSetAttributeMock.prototype.getInitialValue = function () {
        var _a, _b;
        return (_b = (_a = this.initialValue) === null || _a === void 0 ? void 0 : _a.slice()) !== null && _b !== void 0 ? _b : null;
    };
    MultiSelectOptionSetAttributeMock.prototype.getOption = function (param) {
        return this.options.find(function (option) { return typeof param === "number" ? option.value === param : option.text === param; });
    };
    MultiSelectOptionSetAttributeMock.prototype.getOptions = function () {
        return this.options;
    };
    MultiSelectOptionSetAttributeMock.prototype.getSelectedOption = function () {
        var _this = this;
        var _a;
        return ((_a = this.value) !== null && _a !== void 0 ? _a : []).map(function (value) { return _this.getOption(value); }).filter(function (option) { return option != null; });
    };
    MultiSelectOptionSetAttributeMock.prototype.getText = function () {
        var selected = this.getSelectedOption();
        return selected.length ? selected.map(function (option) { return option.text; }) : null;
    };
    MultiSelectOptionSetAttributeMock.prototype.setValue = function (value) {
        var _a;
        _super.prototype.setValue.call(this, (_a = value === null || value === void 0 ? void 0 : value.slice()) !== null && _a !== void 0 ? _a : null);
    };
    return MultiSelectOptionSetAttributeMock;
}(attribute_mock_1.AttributeMock));
exports.MultiSelectOptionSetAttributeMock = MultiSelectOptionSetAttributeMock;
//# sourceMappingURL=multiselectoptionsetattribute.mock.js.map