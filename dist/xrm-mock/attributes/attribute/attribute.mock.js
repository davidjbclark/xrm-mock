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
exports.AttributeMock = void 0;
exports.isAttributeValid = isAttributeValid;
exports.getValidationMessage = getValidationMessage;
exports.saveAttribute = saveAttribute;
exports.refreshAttribute = refreshAttribute;
var xrm_mock_generator_1 = require("../../../xrm-mock-generator/xrm-mock-generator");
var itemcollection_mock_1 = require("../../collection/itemcollection/itemcollection.mock");
var eventcontext_mock_1 = require("../../events/eventcontext/eventcontext.mock");
// Keep snapshots outside the public attribute shape, including mutable Date and lookup values.
var savedValues = new WeakMap();
// An entry marks the column invalid even when setIsValid(false) omits the message.
var validationMessages = new WeakMap();
function copyValue(value) {
    if (value instanceof Date)
        return new Date(value.getTime());
    if (Array.isArray(value))
        return value.map(function (item) { return (__assign({}, item)); });
    return value;
}
// Some versions of @types/xrm omit isValid on the base attribute interface.
function isAttributeValid(attribute) {
    var _a, _b;
    return (_b = (_a = attribute.isValid) === null || _a === void 0 ? void 0 : _a.call(attribute)) !== null && _b !== void 0 ? _b : true;
}
function getValidationMessage(attributes) {
    for (var _i = 0, _a = attributes.get(); _i < _a.length; _i++) {
        var attribute = _a[_i];
        var message = validationMessages.get(attribute);
        if (message)
            return message;
    }
    return undefined;
}
function saveAttribute(attribute) {
    if (!(attribute instanceof AttributeMock))
        return;
    if (attribute.getSubmitMode() === "never") {
        refreshAttribute(attribute);
        return;
    }
    savedValues.set(attribute, copyValue(attribute.value));
    attribute.isDirty = false;
}
function refreshAttribute(attribute, values) {
    if (!(attribute instanceof AttributeMock))
        return;
    var name = attribute.getName();
    var supplied = values && Object.prototype.hasOwnProperty.call(values, name);
    var value = supplied ? values[name] : savedValues.get(attribute);
    // Use the setter so choice controls also update their selected option.
    attribute.setValue(copyValue(value));
    if (supplied)
        savedValues.set(attribute, copyValue(value));
    attribute.isDirty = false;
}
var AttributeMock = /** @class */ (function () {
    function AttributeMock(components) {
        this.attributeType = components.attributeType || "string";
        this.format = components.format;
        this.name = components.name;
        this.value = components.value;
        savedValues.set(this, copyValue(this.value));
        this.isDirty = components.isDirty === true ? true : false;
        this.requiredLevel = components.requiredLevel || "none";
        this.submitMode = components.submitMode || "dirty";
        this.controls = components.controls || new itemcollection_mock_1.ItemCollectionMock();
        this.eventHandlers = components.eventHandlers || [];
    }
    AttributeMock.prototype.addOnChange = function (handler) {
        this.eventHandlers.push(handler);
    };
    AttributeMock.prototype.fireOnChange = function () {
        if (this.eventHandlers.length) {
            var globalContext = xrm_mock_generator_1.XrmMockGenerator.getEventContext();
            var context = new eventcontext_mock_1.EventContextMock(__assign(__assign({}, globalContext), { depth: globalContext.depth ? globalContext.depth + 1 : 1, eventSource: this }));
            for (var _i = 0, _a = this.eventHandlers; _i < _a.length; _i++) {
                var handler = _a[_i];
                handler.call(this, context);
            }
        }
    };
    AttributeMock.prototype.getAttributeType = function () {
        return this.attributeType;
    };
    AttributeMock.prototype.getFormat = function () {
        return this.format;
    };
    AttributeMock.prototype.getIsDirty = function () {
        return this.isDirty;
    };
    AttributeMock.prototype.getName = function () {
        return this.name;
    };
    AttributeMock.prototype.getParent = function () {
        throw new Error("getParent not implemented");
    };
    AttributeMock.prototype.getRequiredLevel = function () {
        return this.requiredLevel;
    };
    AttributeMock.prototype.getSubmitMode = function () {
        return this.submitMode;
    };
    AttributeMock.prototype.getUserPrivilege = function () {
        throw new Error("getUserPrivilege not implemented");
    };
    AttributeMock.prototype.removeOnChange = function (handler) {
        var index = this.eventHandlers.indexOf(handler);
        if (index >= 0)
            this.eventHandlers.splice(index, 1);
    };
    AttributeMock.prototype.setRequiredLevel = function (requirementLevel) {
        this.requiredLevel = requirementLevel;
    };
    AttributeMock.prototype.setSubmitMode = function (submitMode) {
        this.submitMode = submitMode;
    };
    AttributeMock.prototype.getValue = function () {
        return this.value;
    };
    AttributeMock.prototype.setValue = function (value) {
        this.value = value;
        this.isDirty = true;
    };
    AttributeMock.prototype.isValid = function () {
        if (validationMessages.has(this))
            return false;
        var controls = this.controls.get();
        var hasError = controls.some(function (control) {
            return control.getNotifications().some(function (notification) { return notification.notificationLevel === "ERROR"; });
        });
        if (hasError)
            return false;
        if (this.requiredLevel !== "required")
            return true;
        var value = this.getValue();
        if (value != null && value !== "")
            return true;
        return controls.length > 0 && controls.every(function (control) { return !control.getVisible() || control.getDisabled(); });
    };
    AttributeMock.prototype.setIsValid = function (valid, message) {
        if (valid) {
            validationMessages.delete(this);
        }
        else {
            validationMessages.set(this, message);
        }
    };
    return AttributeMock;
}());
exports.AttributeMock = AttributeMock;
//# sourceMappingURL=attribute.mock.js.map