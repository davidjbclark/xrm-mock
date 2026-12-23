"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UtilityMock = void 0;
var mockresponse_1 = require("../async/mockresponse");
var xrmpromise_mock_1 = require("../async/xrmpromise/xrmpromise.mock");
var utilityresponse_1 = require("./utilityresponse");
var contexts = new WeakMap();
var UtilityMock = /** @class */ (function () {
    function UtilityMock(context, entity) {
        var _a, _b;
        this.responses = {
            lookupObjects: new mockresponse_1.MockResponse(),
            getEntityMetadata: new utilityresponse_1.UtilityResponse(),
            getEntityMainFormDescriptor: new utilityresponse_1.UtilityResponse(),
            getAllowedStatusTransitions: new utilityresponse_1.UtilityResponse(),
            invokeProcessAction: new utilityresponse_1.UtilityResponse(),
        };
        this.calls = [];
        this.lookupObjectsCalls = [];
        this.refreshParentGridCalls = [];
        this.progressIndicatorMessage = null;
        this.learningPathAttributeName = "";
        this.resourceStrings = {};
        // Only use the current page when the caller hasn't supplied a context.
        var page = context == null && typeof Xrm !== "undefined" ? Xrm.Page : undefined;
        contexts.set(this, context !== null && context !== void 0 ? context : page === null || page === void 0 ? void 0 : page.context);
        var record = entity !== null && entity !== void 0 ? entity : (_a = page === null || page === void 0 ? void 0 : page.data) === null || _a === void 0 ? void 0 : _a.entity;
        this.pageContext = {
            input: {
                pageType: "entityrecord",
                entityName: (_b = record === null || record === void 0 ? void 0 : record.getEntityName()) !== null && _b !== void 0 ? _b : "contact",
                entityId: record === null || record === void 0 ? void 0 : record.getId(),
            },
        };
    }
    UtilityMock.prototype.alertDialog = function (message, onCloseCallback) {
        alert(message);
        onCloseCallback();
    };
    UtilityMock.prototype.confirmDialog = function (message, yesCloseCallback, noCloseCallback) {
        if (confirm(message)) {
            yesCloseCallback();
        }
        else {
            noCloseCallback();
        }
    };
    UtilityMock.prototype.isActivityType = function (entityType) {
        throw new Error(("is activity type not implemented"));
    };
    UtilityMock.prototype.openQuickCreate = function (entityLogicalName, createFromEntity, parameters) {
        throw new Error(("open quick create not implemented"));
    };
    UtilityMock.prototype.openEntityForm = function (name, id, parameters, windowOptions) {
        throw new Error(("open entity form not implemented"));
    };
    UtilityMock.prototype.openWebResource = function (webResourceName, webResourceData, width, height) {
        throw new Error(("open web resource not implemented"));
    };
    UtilityMock.prototype.closeProgressIndicator = function () {
        this.progressIndicatorMessage = null;
    };
    UtilityMock.prototype.getAllowedStatusTransitions = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return this.respond((_a = this.responses.getAllowedStatusTransitions).takeFor.apply(_a, args), { method: "getAllowedStatusTransitions", args: args });
    };
    UtilityMock.prototype.getEntityMetadata = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return this.respond((_a = this.responses.getEntityMetadata).takeFor.apply(_a, args), { method: "getEntityMetadata", args: args });
    };
    UtilityMock.prototype.getEntityMainFormDescriptor = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        return this.respond((_a = this.responses.getEntityMainFormDescriptor).takeFor.apply(_a, args), { method: "getEntityMainFormDescriptor", args: args });
    };
    UtilityMock.prototype.getGlobalContext = function () {
        return contexts.get(this);
    };
    UtilityMock.prototype.getResourceString = function (webResourceName, key) {
        if (!Object.prototype.hasOwnProperty.call(this.resourceStrings, webResourceName)) {
            throw new Error("".concat(webResourceName, " does not exist."));
        }
        var strings = this.resourceStrings[webResourceName];
        return Object.prototype.hasOwnProperty.call(strings, key) ? strings[key] : null;
    };
    UtilityMock.prototype.invokeProcessAction = function () {
        var _a;
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        // The caller chooses the action's output shape, as in the upstream generic API.
        return this.respond((_a = this.responses.invokeProcessAction).takeFor.apply(_a, args), { method: "invokeProcessAction", args: args });
    };
    UtilityMock.prototype.lookupObjects = function (lookupOptions) {
        var _this = this;
        var outcome = this.responses.lookupObjects.take();
        return xrmpromise_mock_1.XrmPromiseMock.delay(function () {
            _this.lookupObjectsCalls.push(lookupOptions);
            return outcome ? outcome() : [];
        });
    };
    UtilityMock.prototype.refreshParentGrid = function (lookupOptions) {
        this.refreshParentGridCalls.push(lookupOptions);
    };
    UtilityMock.prototype.showProgressIndicator = function (message) {
        this.progressIndicatorMessage = message;
    };
    UtilityMock.prototype.getLearningPathAttributeName = function () {
        return this.learningPathAttributeName;
    };
    UtilityMock.prototype.getPageContext = function () {
        return this.pageContext;
    };
    UtilityMock.prototype.respond = function (outcome, call) {
        var _this = this;
        return xrmpromise_mock_1.XrmPromiseMock.delay(function () {
            _this.calls.push(call);
            if (!outcome) {
                throw new Error("No response configured for Xrm.Utility.".concat(call.method, "."));
            }
            return outcome();
        });
    };
    return UtilityMock;
}());
exports.UtilityMock = UtilityMock;
//# sourceMappingURL=utility.mock.js.map