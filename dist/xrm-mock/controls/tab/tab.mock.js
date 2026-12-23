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
exports.TabMock = void 0;
var array_helper_1 = require("../../../xrm-mock-generator/helpers/array.helper");
var itemcollection_mock_1 = require("../../collection/itemcollection/itemcollection.mock");
var eventcontext_mock_1 = require("../../events/eventcontext/eventcontext.mock");
var formcontext_mock_1 = require("../../formcontext/formcontext.mock");
var uicangetvisibleelement_mock_1 = require("../uicangetvisibleelement/uicangetvisibleelement.mock");
var uifocusable_mock_1 = require("../uifocusable/uifocusable.mock");
var uilabelelement_mock_1 = require("../uilabelelement/uilabelelement.mock");
var uistandardelement_mock_1 = require("../uistandardelement/uistandardelement.mock");
var TabMock = /** @class */ (function () {
    function TabMock(components) {
        var _this = this;
        var _a;
        this.uiStandardElement = components.uiStandardElement
            || new uistandardelement_mock_1.UiStandardElementMock(new uilabelelement_mock_1.UiLabelElementMock(components.name), new uicangetvisibleelement_mock_1.UiCanGetVisibleElementMock(true));
        this.uiFocusableElement = components.uiFocusableElement || new uifocusable_mock_1.UiFocusableMock(false);
        this.name = components.name;
        this.parent = components.parent;
        this.displayState = components.displayState || "expanded";
        this.contentType = (_a = components.contentType) !== null && _a !== void 0 ? _a : "cardSections";
        this.tabStateChangeHandlers = components.tabStateChangeHandlers || [];
        this.sections = components.sections || new itemcollection_mock_1.ItemCollectionMock([]);
        (0, formcontext_mock_1.captureForm)(this);
        this.sections.forEach(function (section, index) {
            var sectionMock = section;
            if (sectionMock) {
                sectionMock.parent = _this;
            }
        });
    }
    TabMock.prototype.getDisplayState = function () {
        return this.displayState;
    };
    TabMock.prototype.getContentType = function () {
        return this.contentType;
    };
    TabMock.prototype.setContentType = function (contentType) {
        this.contentType = contentType;
    };
    TabMock.prototype.getName = function () {
        return this.name;
    };
    TabMock.prototype.getParent = function () {
        return this.parent;
    };
    TabMock.prototype.setDisplayState = function (displayState) {
        var _this = this;
        if (this.displayState === displayState)
            return;
        this.displayState = displayState;
        if (!this.tabStateChangeHandlers.length)
            return;
        var event = (0, formcontext_mock_1.createEvent)(this);
        this.tabStateChangeHandlers.slice().forEach(function (handler, depth) {
            handler.call(_this, new eventcontext_mock_1.EventContextMock(__assign(__assign({}, event), { depth: depth })));
        });
    };
    TabMock.prototype.setVisible = function (visible) {
        return this.uiStandardElement.setVisible(visible);
    };
    TabMock.prototype.getVisible = function () {
        return this.uiStandardElement.getVisible()
            && (!this.sections.getLength() || this.sections.get().some(function (section) { return section.getVisible(); }));
    };
    TabMock.prototype.getLabel = function () {
        return this.uiStandardElement.getLabel();
    };
    TabMock.prototype.setLabel = function (label) {
        return this.uiStandardElement.setLabel(label);
    };
    TabMock.prototype.setFocus = function () {
        return this.uiFocusableElement.setFocus();
    };
    TabMock.prototype.addTabStateChange = function (handler) {
        this.tabStateChangeHandlers.push(handler);
    };
    TabMock.prototype.removeTabStateChange = function (handler) {
        (0, array_helper_1.removeHandler)(this.tabStateChangeHandlers, handler);
    };
    return TabMock;
}());
exports.TabMock = TabMock;
//# sourceMappingURL=tab.mock.js.map