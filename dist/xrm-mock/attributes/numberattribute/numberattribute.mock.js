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
Object.defineProperty(exports, "__esModule", { value: true });
exports.NumberAttributeMock = void 0;
var attribute_mock_1 = require("../attribute/attribute.mock");
var NumberAttributeMock = /** @class */ (function (_super) {
    __extends(NumberAttributeMock, _super);
    function NumberAttributeMock(components) {
        var _this = _super.call(this, NumberAttributeMock.defaultComponents(components)) || this;
        _this.min = components.min;
        _this.max = components.max;
        _this.precision = components.precision;
        _this.validatePrecision();
        return _this;
    }
    NumberAttributeMock.defaultComponents = function (components) {
        components.format = components.format || "none";
        components.precision = components.precision || 0;
        if (!components.attributeType) {
            components.attributeType = "decimal";
        }
        components.value = components.value === undefined ? null : components.value;
        return components;
    };
    NumberAttributeMock.prototype.getAttributeType = function () {
        return this.attributeType;
    };
    NumberAttributeMock.prototype.getFormat = function () {
        return _super.prototype.getFormat.call(this);
    };
    NumberAttributeMock.prototype.getMax = function () {
        return this.max;
    };
    NumberAttributeMock.prototype.getMin = function () {
        return this.min;
    };
    NumberAttributeMock.prototype.getPrecision = function () {
        return this.precision;
    };
    NumberAttributeMock.prototype.setPrecision = function (value) {
        this.precision = value;
    };
    NumberAttributeMock.prototype.isValid = function () {
        return _super.prototype.isValid.call(this) && !this.getRangeError(this.getValue());
    };
    NumberAttributeMock.prototype.setValue = function (value) {
        var error = this.getRangeError(value);
        if (error)
            throw new Error(error);
        _super.prototype.setValue.call(this, value);
    };
    NumberAttributeMock.prototype.getRangeError = function (value) {
        if (value == null)
            return undefined;
        if (this.min != null && value < this.min)
            return "value cannot be below the min of " + this.min;
        if (this.max != null && value > this.max)
            return "value cannot be above the max of " + this.max;
        return undefined;
    };
    NumberAttributeMock.prototype.validatePrecision = function () {
        if (this.precision > 10) {
            throw new Error(("precision cannot be greater than 10, but was ".concat(this.precision)));
        }
        else if (this.precision < 0) {
            throw new Error(("precision cannot be less than 0, but was ".concat(this.precision)));
        }
    };
    return NumberAttributeMock;
}(attribute_mock_1.AttributeMock));
exports.NumberAttributeMock = NumberAttributeMock;
//# sourceMappingURL=numberattribute.mock.js.map