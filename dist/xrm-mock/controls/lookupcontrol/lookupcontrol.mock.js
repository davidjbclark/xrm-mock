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
exports.LookupControlMock = void 0;
var eventcontext_mock_1 = require("../../events/eventcontext/eventcontext.mock");
var eventcontextwitheventargs_mock_1 = require("../../events/eventcontextwitheventargs.mock");
var formcontext_mock_1 = require("../../formcontext/formcontext.mock");
var standardcontrol_mock_1 = require("../standardcontrol/standardcontrol.mock");
var LookupControlMock = /** @class */ (function (_super) {
    __extends(LookupControlMock, _super);
    function LookupControlMock(components) {
        var _this = _super.call(this, LookupControlMock.defaultComponents(components)) || this;
        _this.entityTypes = components.entityTypes || [];
        _this.filters = components.filters || [];
        _this.onLookupTagHandlers = components.onLookupTagHandlers || [];
        _this.preSearchHandlers = components.preSearchHandlers || [];
        _this.views = components.views || [];
        if (_this.views && _this.views.length > 1) {
            var defaultViews = _this.views.filter(function (v) { return v.isDefault; }).length;
            if (defaultViews > 1) {
                throw new Error("Lookup Control cannot have more than one default view.");
            }
            else if (defaultViews === 0) {
                _this.views[0].isDefault = true;
            }
        }
        return _this;
    }
    LookupControlMock.defaultComponents = function (components) {
        components.controlType = "lookup";
        return components;
    };
    LookupControlMock.prototype.addOnLookupTagClick = function (handler) {
        this.onLookupTagHandlers.push(handler);
    };
    LookupControlMock.prototype.addPreSearch = function (handler) {
        this.preSearchHandlers.push(handler);
    };
    LookupControlMock.prototype.addCustomFilter = function (filter, entityLogicalName) {
        this.filters.push({ filter: filter, entityLogicalName: entityLogicalName });
    };
    LookupControlMock.prototype.addCustomView = function (viewId, entityName, viewDisplayName, fetchXml, layoutXml, isDefault) {
        if (isDefault && this.views.filter(function (v) { return v.isDefault; }).length > 0) {
            throw new Error("Lookup Control cannot have more than one default view.");
        }
        this.views.push({
            entityName: entityName,
            fetchXml: fetchXml,
            isDefault: isDefault,
            layoutXml: layoutXml,
            viewDisplayName: viewDisplayName,
            viewId: viewId,
        });
    };
    LookupControlMock.prototype.fireOnLookupTagClick = function (contextOrTag) {
        var _a, _b;
        var context;
        if (contextOrTag && !("id" in contextOrTag)) {
            context = contextOrTag;
        }
        else {
            var selected = (_b = (_a = this.attribute) === null || _a === void 0 ? void 0 : _a.getValue()) === null || _b === void 0 ? void 0 : _b[0];
            var tag_1 = contextOrTag && "id" in contextOrTag ? contextOrTag
                : selected && __assign(__assign({}, selected), { fieldName: this.attribute.getName() });
            if (!tag_1)
                throw new Error("No lookup tag value was supplied or selected.");
            var prevented_1 = false;
            context = new eventcontextwitheventargs_mock_1.EventContextWithEventArgsMock(__assign(__assign({}, (0, formcontext_mock_1.createEvent)(this)), { eventArgs: {
                    getTagValue: function () { return tag_1; },
                    preventDefault: function () { prevented_1 = true; },
                    isDefaultPrevented: function () { return prevented_1; },
                } }));
        }
        for (var _i = 0, _c = this.onLookupTagHandlers; _i < _c.length; _i++) {
            var handler = _c[_i];
            handler(context);
        }
        return context;
    };
    LookupControlMock.prototype.firePreSearch = function (context) {
        if (context === void 0) { context = new eventcontext_mock_1.EventContextMock((0, formcontext_mock_1.createEvent)(this)); }
        for (var _i = 0, _a = this.preSearchHandlers; _i < _a.length; _i++) {
            var handler = _a[_i];
            handler(context);
        }
    };
    LookupControlMock.prototype.getDefaultView = function () {
        for (var _i = 0, _a = this.views; _i < _a.length; _i++) {
            var view = _a[_i];
            if (view.isDefault) {
                return view.viewId;
            }
        }
        throw new Error("No default view was found!");
    };
    LookupControlMock.prototype.getEntityTypes = function () {
        return this.entityTypes;
    };
    LookupControlMock.prototype.setEntityTypes = function (entityLogicalNames) {
        this.entityTypes = entityLogicalNames;
    };
    LookupControlMock.prototype.removeOnLookupTagClick = function (handler) {
        var index = this.onLookupTagHandlers.indexOf(handler);
        while (index >= 0) {
            this.onLookupTagHandlers.splice(index, 1);
            index = this.onLookupTagHandlers.indexOf(handler);
        }
    };
    LookupControlMock.prototype.removePreSearch = function (handler) {
        var index = this.preSearchHandlers.indexOf(handler);
        while (index >= 0) {
            this.preSearchHandlers.splice(index, 1);
            index = this.preSearchHandlers.indexOf(handler);
        }
    };
    LookupControlMock.prototype.setDefaultView = function (viewGuid) {
        for (var _i = 0, _a = this.views; _i < _a.length; _i++) {
            var view = _a[_i];
            view.isDefault = view.viewId === viewGuid;
        }
    };
    return LookupControlMock;
}(standardcontrol_mock_1.StandardControlMock));
exports.LookupControlMock = LookupControlMock;
//# sourceMappingURL=lookupcontrol.mock.js.map