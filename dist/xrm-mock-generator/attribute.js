"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var formcontext_mock_1 = require("../xrm-mock/formcontext/formcontext.mock");
var XrmMock = require("../xrm-mock/index");
var control_1 = require("./control");
var Attribute = /** @class */ (function () {
    function Attribute(form, control) {
        if (control === void 0) { control = new control_1.default(form); }
        this.form = form;
        this.control = control;
    }
    Attribute.prototype.createBoolean = function (nameOrComponents, valueOrControlComponents) {
        var _this = this;
        if (typeof (nameOrComponents) === "string") {
            var components = { name: nameOrComponents, value: valueOrControlComponents };
            var controls = [{ name: nameOrComponents }];
            return this.associateAttribute(new XrmMock.BooleanAttributeMock(components), controls, function (components) { return _this.control.createBoolean(components); });
        }
        else {
            return this.associateAttribute(new XrmMock.BooleanAttributeMock(nameOrComponents), this.arrayify(valueOrControlComponents), function (components) { return _this.control.createBoolean(components); });
        }
    };
    Attribute.prototype.createDate = function (nameOrComponents, valueOrControlComponents) {
        var _this = this;
        if (typeof (nameOrComponents) === "string") {
            var components = { name: nameOrComponents, value: valueOrControlComponents };
            var controls = [{ name: nameOrComponents }];
            return this.associateAttribute(new XrmMock.DateAttributeMock(components), controls, function (components) { return _this.control.createDate(components); });
        }
        else {
            return this.associateAttribute(new XrmMock.DateAttributeMock(nameOrComponents), this.arrayify(valueOrControlComponents), function (components) { return _this.control.createDate(components); });
        }
    };
    Attribute.prototype.createLookup = function (nameOrComponents, valueOrControlComponents) {
        var _this = this;
        if (typeof (nameOrComponents) === "string") {
            var components = {
                isPartyList: valueOrControlComponents && Array.isArray(valueOrControlComponents),
                name: nameOrComponents,
                value: valueOrControlComponents ? this.arrayify(valueOrControlComponents) : null
            };
            var controls = [{ name: nameOrComponents }];
            return this.associateAttribute(new XrmMock.LookupAttributeMock(components), controls, function (components) { return _this.control.createLookup(components); });
        }
        else {
            return this.associateAttribute(new XrmMock.LookupAttributeMock(nameOrComponents), this.arrayify(valueOrControlComponents), function (components) { return _this.control.createLookup(components); });
        }
    };
    Attribute.prototype.createMultiSelectOptionSet = function (nameOrComponents, valueOrControls, options) {
        var _this = this;
        if (typeof nameOrComponents === "string") {
            var components = { name: nameOrComponents, value: valueOrControls, options: options };
            return this.associateAttribute(new XrmMock.MultiSelectOptionSetAttributeMock(components), [{ name: nameOrComponents }], function (components) { return _this.control.createMultiSelectOptionSet(components); });
        }
        return this.associateAttribute(new XrmMock.MultiSelectOptionSetAttributeMock(nameOrComponents), this.arrayify(valueOrControls), function (components) { return _this.control.createMultiSelectOptionSet(components); });
    };
    Attribute.prototype.createNumber = function (nameOrComponents, valueOrControlComponents) {
        var _this = this;
        if (typeof (nameOrComponents) === "string") {
            var components = { name: nameOrComponents, value: valueOrControlComponents };
            var controls = [{ name: nameOrComponents }];
            return this.associateAttribute(new XrmMock.NumberAttributeMock(components), controls, function (components) { return _this.control.createNumber(components); });
        }
        else {
            return this.associateAttribute(new XrmMock.NumberAttributeMock(nameOrComponents), this.arrayify(valueOrControlComponents), function (components) { return _this.control.createNumber(components); });
        }
    };
    Attribute.prototype.createOptionSet = function (nameOrComponents, valueOrControlComponents, options) {
        return typeof (nameOrComponents) === "string"
            ? this.createOptionSetFromParameters(nameOrComponents, valueOrControlComponents, options)
            : this.createOptionSetFromComponents(nameOrComponents, this.arrayify(valueOrControlComponents));
    };
    Attribute.prototype.createString = function (nameOrComponents, valueOrControlComponents) {
        var _this = this;
        if (valueOrControlComponents === void 0) { valueOrControlComponents = null; }
        if (typeof (nameOrComponents) === "string") {
            var components = { name: nameOrComponents, value: valueOrControlComponents };
            var controls = [{ name: nameOrComponents }];
            return this.associateAttribute(new XrmMock.StringAttributeMock(components), controls, function (components) { return _this.control.createString(components); });
        }
        else {
            return this.associateAttribute(new XrmMock.StringAttributeMock(nameOrComponents), this.arrayify(valueOrControlComponents), function (components) { return _this.control.createString(components); });
        }
    };
    Attribute.prototype.createOptionSetFromParameters = function (name, value, options) {
        var _this = this;
        var num;
        if (value !== null
            && value !== undefined) {
            if (!options) {
                options = [typeof value === "string"
                        ? { text: value, value: 0 }
                        : { text: value.toString(), value: value }];
            }
            if (typeof value === "string") {
                var option = options.filter(function (o) { return o.text === value; })[0];
                num = option.value;
            }
            else {
                num = value;
            }
        }
        else {
            num = undefined;
        }
        var components = {
            name: name,
            options: options,
        };
        if (num || num === 0) {
            components.value = num;
        }
        var controls = [{ name: name, options: options }];
        return this.associateAttribute(new XrmMock.OptionSetAttributeMock(components), controls, function (components) { return _this.control.createOptionSet(components); });
    };
    Attribute.prototype.createOptionSetFromComponents = function (components, controls) {
        var _this = this;
        if (components.options && components.options.length > 0) {
            controls.filter(function (c) { return !c.options; })
                .forEach(function (c) {
                c.options = components.options;
            });
        }
        return this.associateAttribute(new XrmMock.OptionSetAttributeMock(components), controls, function (components) { return _this.control.createOptionSet(components); });
    };
    Attribute.prototype.addAttribute = function (attribute) {
        var _a;
        var form = (_a = this.form) !== null && _a !== void 0 ? _a : (0, formcontext_mock_1.defaultForm)();
        form.data.entity.attributes.push(attribute);
    };
    /** Register an attribute and create its controls through a typed factory. */
    Attribute.prototype.associateAttribute = function (attribute, controls, createControl) {
        var _this = this;
        this.addAttribute(attribute);
        controls.forEach(function (control) {
            var components = Object.assign(control, { attribute: attribute, name: control.name });
            _this.defaultName(components, attribute);
            createControl(components);
        });
        return attribute;
    };
    Attribute.prototype.defaultName = function (control, attribute) {
        var names = [];
        attribute.controls.forEach(function (c) {
            names.push(c.getName());
        });
        if (!control.name) {
            control.name = attribute.getName();
        }
        else if (names.indexOf(control.name) >= 0) {
            throw new Error("Name ".concat(control.name, " has already been defined for a control for attribute ").concat(attribute.getName()));
        }
        var i = 1;
        while (names.indexOf(control.name) >= 0) {
            control.name = attribute.getName() + i++;
        }
    };
    Attribute.prototype.arrayify = function (possibleArray) {
        if (!possibleArray) {
            return [];
        }
        else if (possibleArray instanceof Array) {
            return possibleArray;
        }
        else {
            return [possibleArray];
        }
    };
    return Attribute;
}());
exports.default = Attribute;
//# sourceMappingURL=attribute.js.map