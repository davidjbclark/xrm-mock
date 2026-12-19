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
exports.shouldSubmit = shouldSubmit;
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
function shouldSubmit(attribute) {
    var mode = attribute.getSubmitMode();
    return mode === "always" || (mode === "dirty" && attribute.getIsDirty());
}
function saveAttribute(attribute) {
    if (!(attribute instanceof AttributeMock))
        return;
    if (shouldSubmit(attribute)) {
        savedValues.set(attribute, { value: copyValue(attribute.value) });
    }
    else if (attribute.getSubmitMode() === "never" || savedValues.get(attribute).override) {
        // Discard unsent edits without replacing untouched Date and lookup objects.
        refreshAttribute(attribute);
    }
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
        var _this = this;
        this.attributeType = components.attributeType || "string";
        this.format = components.format;
        this.name = components.name;
        this.value = components.value;
        savedValues.set(this, { value: copyValue(this.value) });
        // Keep isDirty enumerable for callers that copy mocks, and detect mutable edits on read.
        Object.defineProperty(this, "isDirty", {
            configurable: true,
            enumerable: true,
            get: function () {
                var _a, _b;
                var saved = savedValues.get(_this);
                if (saved.override && !sameValue(_this.value, saved.override.value))
                    saved.override = undefined;
                return (_b = (_a = saved.override) === null || _a === void 0 ? void 0 : _a.dirty) !== null && _b !== void 0 ? _b : !sameValue(_this.value, saved.value);
            },
            set: function (dirty) {
                savedValues.get(_this).override = { value: copyValue(_this.value), dirty: dirty };
            },
        });
        if (components.isDirty)
            this.isDirty = true;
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
        savedValues.get(this).override = undefined;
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