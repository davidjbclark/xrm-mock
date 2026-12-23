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
        var _a, _b;
        this.onLoadHandlers = [];
        this.loadedHandlers = [];
        this.process = components.process;
        this.controls = components.controls || new itemcollection_mock_1.ItemCollectionMock([]);
        this.footerSection = (_a = components.footerSection) !== null && _a !== void 0 ? _a : new FooterSectionMock();
        this.formSelector = components.formSelector;
        this.headerSection = (_b = components.headerSection) !== null && _b !== void 0 ? _b : new HeaderSectionMock();
        this.navigation = components.navigation;
        this.tabs = components.tabs || new itemcollection_mock_1.ItemCollectionMock([]);
        this.quickForms = components.quickForms || new itemcollection_mock_1.ItemCollectionMock([]);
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
        throw new Error(("close not implemented"));
    };
    UiMock.prototype.getFormType = function () {
        if (this.formSelector) {
            var currentForm = this.formSelector.getCurrentItem();
            if (currentForm) {
                return currentForm.formType;
            }
        }
        else {
            return 0 /* XrmEnum.FormType.Undefined */;
        }
    };
    UiMock.prototype.getViewPortHeight = function () {
        throw new Error(("getViewPortHeight not implemented"));
    };
    UiMock.prototype.getViewPortWidth = function () {
        throw new Error(("getViewPortWidth not implemented"));
    };
    UiMock.prototype.refreshRibbon = function () {
        throw new Error(("refreshRibbon not implemented"));
    };
    UiMock.prototype.setFormEntityName = function (arg) {
        throw new Error(("setFormEntityName not implemented"));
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