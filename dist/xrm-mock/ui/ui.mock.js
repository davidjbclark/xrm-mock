"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UiMock = void 0;
var array_helper_1 = require("../../xrm-mock-generator/helpers/array.helper");
var itemcollection_mock_1 = require("../collection/itemcollection/itemcollection.mock");
var HeaderSectionMock = /** @class */ (function () {
    function HeaderSectionMock() {
        this.bodyVisible = true;
        this.commandBarVisible = true;
        this.tabNavigatorVisible = true;
    }
    HeaderSectionMock.prototype.getBodyVisible = function () { return this.bodyVisible; };
    HeaderSectionMock.prototype.setBodyVisible = function (visible) { this.bodyVisible = visible; };
    HeaderSectionMock.prototype.getCommandBarVisible = function () { return this.commandBarVisible; };
    HeaderSectionMock.prototype.setCommandBarVisible = function (visible) { this.commandBarVisible = visible; };
    HeaderSectionMock.prototype.getTabNavigatorVisible = function () { return this.tabNavigatorVisible; };
    HeaderSectionMock.prototype.setTabNavigatorVisible = function (visible) { this.tabNavigatorVisible = visible; };
    return HeaderSectionMock;
}());
var FooterSectionMock = /** @class */ (function () {
    function FooterSectionMock() {
        this.visible = true;
    }
    FooterSectionMock.prototype.getVisible = function () { return this.visible; };
    FooterSectionMock.prototype.setVisible = function (visible) { this.visible = visible; };
    return FooterSectionMock;
}());
var UiMock = /** @class */ (function () {
    function UiMock(components) {
        var _a, _b, _c, _d, _e;
        this.closeCalls = 0;
        this.refreshRibbonCalls = [];
        this.formEntityName = "";
        this.onLoadHandlers = [];
        this.loadedHandlers = [];
        this.process = components.process;
        this.controls = components.controls || new itemcollection_mock_1.ItemCollectionMock([]);
        this.footerSection = (_a = components.footerSection) !== null && _a !== void 0 ? _a : new FooterSectionMock();
        this.formSelector = components.formSelector;
        this.headerSection = (_b = components.headerSection) !== null && _b !== void 0 ? _b : new HeaderSectionMock();
        this.navigation = (_c = components.navigation) !== null && _c !== void 0 ? _c : { items: new itemcollection_mock_1.ItemCollectionMock([]) };
        this.tabs = components.tabs || new itemcollection_mock_1.ItemCollectionMock([]);
        this.quickForms = components.quickForms || new itemcollection_mock_1.ItemCollectionMock([]);
        this.formTypeOverride = components.formType;
        this.viewPortSize = { height: (_d = components.viewPortHeight) !== null && _d !== void 0 ? _d : 0, width: (_e = components.viewPortWidth) !== null && _e !== void 0 ? _e : 0 };
    }
    UiMock.prototype.setFormNotification = function (message, level, uniqueId) {
        var formNotificationAlreadyExists = false;
        if (this.formNotifications && this.formNotifications.length) {
            formNotificationAlreadyExists = this._getFormNotificationExists(this.formNotifications, uniqueId);
        }
        if (formNotificationAlreadyExists) {
            return false;
        }
        else {
            if (this.formNotifications && this.formNotifications.length) {
                this.formNotifications.unshift({ message: message, level: level, uniqueId: uniqueId });
            }
            else {
                this.formNotifications = [{ message: message, level: level, uniqueId: uniqueId }];
            }
            return true;
        }
    };
    UiMock.prototype.clearFormNotification = function (uniqueId) {
        if (this.formNotifications && this.formNotifications.length) {
            var matchingNotificationsById = this.formNotifications.filter(function (item) {
                return item.uniqueId === uniqueId;
            });
            if (matchingNotificationsById && matchingNotificationsById.length) {
                var index = this.formNotifications.indexOf(matchingNotificationsById[0]);
                this.formNotifications.splice(index, 1);
                return true;
            }
            else {
                return false;
            }
        }
        return false;
    };
    UiMock.prototype.close = function () {
        this.closeCalls++;
    };
    UiMock.prototype.getFormType = function () {
        var _a, _b, _c, _d, _e;
        var forms = (_b = (_a = this.formSelector) === null || _a === void 0 ? void 0 : _a.items.get()) !== null && _b !== void 0 ? _b : [];
        var current = (_c = forms.filter(function (item) { return item.currentItem; })[0]) !== null && _c !== void 0 ? _c : (forms.length === 1 ? forms[0] : undefined);
        return (_e = (_d = this.formTypeOverride) !== null && _d !== void 0 ? _d : current === null || current === void 0 ? void 0 : current.formType) !== null && _e !== void 0 ? _e : 0 /* XrmEnum.FormType.Undefined */;
    };
    UiMock.prototype.getViewPortHeight = function () {
        return this.viewPortSize.height;
    };
    UiMock.prototype.getViewPortWidth = function () {
        return this.viewPortSize.width;
    };
    UiMock.prototype.refreshRibbon = function (refreshAll) {
        this.refreshRibbonCalls.push(refreshAll);
    };
    UiMock.prototype.setFormEntityName = function (arg) {
        this.formEntityName = arg;
    };
    UiMock.prototype.addLoaded = function (handler) {
        this.loadedHandlers.push(handler);
    };
    UiMock.prototype.removeLoaded = function (handler) {
        (0, array_helper_1.removeHandler)(this.loadedHandlers, handler);
    };
    UiMock.prototype.addOnLoad = function (handler) {
        this.onLoadHandlers.push(handler);
    };
    UiMock.prototype.removeOnLoad = function (handler) {
        (0, array_helper_1.removeHandler)(this.onLoadHandlers, handler);
    };
    UiMock.prototype._getFormNotificationExists = function (notifications, uniqueId) {
        var matchingNotificationsById = notifications.filter(function (item) {
            return item.uniqueId === uniqueId;
        });
        return matchingNotificationsById && matchingNotificationsById.length ? true : false;
    };
    return UiMock;
}());
exports.UiMock = UiMock;
//# sourceMappingURL=ui.mock.js.map