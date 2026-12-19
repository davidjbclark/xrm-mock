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
exports.saveAttribute = saveAttribute;
exports.refreshAttribute = refreshAttribute;
var xrm_mock_generator_1 = require("../../../xrm-mock-generator/xrm-mock-generator");
var itemcollection_mock_1 = require("../../collection/itemcollection/itemcollection.mock");
var eventcontext_mock_1 = require("../../events/eventcontext/eventcontext.mock");
// Keep snapshots outside the public attribute shape, including mutable Date and lookup values.
var savedValues = new WeakMap();
function copyValue(value) {
    if (value instanceof Date)
        return new Date(value.getTime());
    if (Array.isArray(value))
        return value.map(function (item) { return (__assign({}, item)); });
    return value;
}
function isEmpty(value) {
    return value == null || (Array.isArray(value) && value.length === 0);
}
function sameValue(left, right) {
    if (left === right)
        return true;
    if (left instanceof Date && right instanceof Date)
        return left.getTime() === right.getTime();
    if (Array.isArray(left) && Array.isArray(right)) {
        return left.length === right.length && left.every(function (item, index) {
            var other = right[index];
            return item.id === other.id && item.entityType === other.entityType && item.name === other.name;
        });
    }
    return isEmpty(left) && isEmpty(right);
}
function saveAttribute(attribute) {
    if (!(attribute instanceof AttributeMock))
        return;
    if (attribute.getSubmitMode() === "never") {
        refreshAttribute(attribute);
        return;
    }
    savedValues.set(attribute, { value: copyValue(attribute.value) });
}
function refreshAttribute(attribute, values) {
    if (!(attribute instanceof AttributeMock))
        return false;
    var name = attribute.getName();
    var supplied = values != null && Object.prototype.hasOwnProperty.call(values, name);
    var value = supplied ? values[name] : savedValues.get(attribute).value;
    var changed = supplied && !sameValue(attribute.value, value);
    // Use the setter so choice controls also update their selected option.
    attribute.setValue(copyValue(value));
    if (supplied)
        savedValues.set(attribute, { value: copyValue(value) });
    return changed;
}
var AttributeMock = /** @class */ (function () {
    function AttributeMock(components) {
        this.attributeType = components.attributeType || "string";
        this.format = components.format;
        this.name = components.name;
        this.value = components.value;
        savedValues.set(this, { value: copyValue(this.value), dirtyOverride: components.isDirty || undefined });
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
    Object.defineProperty(AttributeMock.prototype, "isDirty", {
        // Compare on read because callers can edit a Date or a lookup returned by getValue().
        get: function () {
            var _a;
            var saved = savedValues.get(this);
            return (_a = saved.dirtyOverride) !== null && _a !== void 0 ? _a : !sameValue(this.value, saved.value);
        },
        set: function (dirty) {
            savedValues.get(this).dirtyOverride = dirty;
        },
        enumerable: false,
        configurable: true
    });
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
        savedValues.get(this).dirtyOverride = undefined;
    };
    AttributeMock.prototype.isValid = function () {
        throw new Error("isValid not implemented");
    };
    AttributeMock.prototype.setIsValid = function (valid, message) {
        throw new Error("setIsValid not implemented");
    };
    return AttributeMock;
}());
exports.AttributeMock = AttributeMock;
//# sourceMappingURL=attribute.mock.js.map