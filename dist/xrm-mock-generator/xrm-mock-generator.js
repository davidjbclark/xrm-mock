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
exports.XrmMockGenerator = void 0;
var XrmMock = require("../xrm-mock/index");
var app_1 = require("./app");
var attribute_1 = require("./attribute");
var context_1 = require("./context");
var control_1 = require("./control");
var device_1 = require("./device");
var eventcontext_1 = require("./eventcontext");
var form_1 = require("./form");
var formcontext_1 = require("./formcontext");
var mobile_1 = require("./mobile");
var navigation_1 = require("./navigation");
var section_1 = require("./section");
var tab_1 = require("./tab");
var utility_1 = require("./utility");
var webapi_1 = require("./webapi");
var XrmMockGenerator = /** @class */ (function () {
    function XrmMockGenerator() {
    }
    XrmMockGenerator.initialise = function (components) {
        components = components || {};
        var context = components.context || context_1.default.createContext();
        var form = formcontext_1.default.createFormContext(components.entity, components.ui, components.process);
        var event = form.data.eventContext;
        event.context = context;
        var webApi = new webapi_1.default();
        var xrm = new XrmMock.XrmStaticMock({
            app: app_1.default.createApp(),
            device: device_1.default.createDevice(),
            encoding: new XrmMock.EncodingMock(),
            mobile: mobile_1.default.createMobile(),
            navigation: navigation_1.default.createNavigation(),
            panel: new XrmMock.PanelMock(),
            page: new XrmMock.PageMock(context, form),
            utility: utility_1.default.createUtility(context, form.data.entity),
            webApi: webapi_1.default.createApi(context.client, webApi),
        });
        this.context = context;
        this.formContext = form;
        this.eventContext = event;
        this.Control = new control_1.default(form);
        this.Attribute = new attribute_1.default(form, this.Control);
        this.Tab = new tab_1.default(form);
        this.WebApi = webApi;
        if (typeof global === "undefined") {
            window.Xrm = xrm;
        }
        else {
            global.Xrm = xrm;
        }
        return xrm;
    };
    XrmMockGenerator.getEventContext = function () {
        return this.eventContext;
    };
    XrmMockGenerator.getData = function () {
        return this.formContext.data;
    };
    /** Return a snapshot of the active form notifications in display order, newest first. */
    XrmMockGenerator.getFormNotifications = function () {
        var _a;
        var ui = this.formContext.ui;
        return ((_a = ui.formNotifications) !== null && _a !== void 0 ? _a : []).map(function (notification) { return (__assign({}, notification)); });
    };
    XrmMockGenerator.getFormContext = function () {
        return this.formContext;
    };
    XrmMockGenerator.EventContext = new eventcontext_1.default();
    XrmMockGenerator.FormContext = new formcontext_1.default();
    XrmMockGenerator.Attribute = new attribute_1.default();
    XrmMockGenerator.Context = new context_1.default();
    XrmMockGenerator.Control = new control_1.default();
    XrmMockGenerator.Device = new device_1.default();
    XrmMockGenerator.Mobile = new mobile_1.default();
    XrmMockGenerator.Tab = new tab_1.default();
    XrmMockGenerator.Section = new section_1.default();
    XrmMockGenerator.Form = new form_1.default();
    XrmMockGenerator.Navigation = new navigation_1.default();
    XrmMockGenerator.WebApi = new webapi_1.default();
    XrmMockGenerator.Utility = new utility_1.default();
    XrmMockGenerator.App = new app_1.default();
    return XrmMockGenerator;
}());
exports.XrmMockGenerator = XrmMockGenerator;
//# sourceMappingURL=xrm-mock-generator.js.map