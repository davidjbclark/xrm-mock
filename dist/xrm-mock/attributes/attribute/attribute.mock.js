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
exports.isEmpty = isEmpty;
exports.shouldSubmit = shouldSubmit;
exports.saveAttribute = saveAttribute;
exports.refreshAttribute = refreshAttribute;
var itemcollection_mock_1 = require("../../collection/itemcollection/itemcollection.mock");
var eventcontext_mock_1 = require("../../events/eventcontext/eventcontext.mock");
var formcontext_mock_1 = require("../../formcontext/formcontext.mock");
// Keep snapshots outside the public attribute shape, including mutable dates, lookups and choices.
var savedValues = new WeakMap();
// An entry marks the column invalid even when setIsValid(false) omits the message.
var validationMessages = new WeakMap();
function isSelection(value) {
    return typeof value[0] === "number";
}
function copyValue(value) {
    if (value instanceof Date)
        return new Date(value.getTime());
    if (Array.isArray(value))
        return isSelection(value) ? value.slice() : value.map(function (item) { return (__assign({}, item)); });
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
            if (typeof item === "number" || typeof other === "number")
                return item === other;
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
        var _a;
        (0, formcontext_mock_1.captureForm)(this);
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
        this.userPrivilege = (_a = components.userPrivilege) !== null && _a !== void 0 ? _a : { canCreate: true, canRead: true, canUpdate: true };
    }
    AttributeMock.prototype.addOnChange = function (handler) {
        this.eventHandlers.push(handler);
    };
    AttributeMock.prototype.fireOnChange = function () {
        if (this.eventHandlers.length) {
            var context = new eventcontext_mock_1.EventContextMock((0, formcontext_mock_1.createEvent)(this));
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
        var form = (0, formcontext_mock_1.createEvent)(this).formContext;
        if (!form)
            throw new Error("Attribute is not bound to a form.");
        return form.data.entity;
    };
    AttributeMock.prototype.getRequiredLevel = function () {
        return this.requiredLevel;
    };
    AttributeMock.prototype.getSubmitMode = function () {
        return this.submitMode;
    };
    AttributeMock.prototype.getUserPrivilege = function () {
        return this.userPrivilege;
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
        if (!isEmpty(value) && value !== "")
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