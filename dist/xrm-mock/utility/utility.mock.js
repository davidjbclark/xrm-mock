"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UtilityMock = void 0;
var mockresponse_1 = require("../async/mockresponse");
var xrmpromise_mock_1 = require("../async/xrmpromise/xrmpromise.mock");
var contexts = new WeakMap();
var UtilityMock = /** @class */ (function () {
    function UtilityMock(context, entity) {
        var _a, _b;
        this.responses = { lookupObjects: new mockresponse_1.MockResponse() };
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
    UtilityMock.prototype.getAllowedStatusTransitions = function (entityName, stateCode) {
        throw new Error("Method not implemented.");
    };
    UtilityMock.prototype.getEntityMetadata = function (entityName, attributes) {
        throw new Error("Method not implemented.");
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
    UtilityMock.prototype.invokeProcessAction = function (name, parameters) {
        throw new Error("Method not implemented.");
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
    return UtilityMock;
}());
exports.UtilityMock = UtilityMock;
//# sourceMappingURL=utility.mock.js.map