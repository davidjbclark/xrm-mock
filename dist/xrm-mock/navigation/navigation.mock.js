"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NavigationStaticMock = void 0;
var mockresponse_1 = require("../async/mockresponse");
var xrmpromise_mock_1 = require("../async/xrmpromise/xrmpromise.mock");
function respond(response, record, defaultValue) {
    var outcome = response.take();
    return xrmpromise_mock_1.XrmPromiseMock.delay(function () {
        record();
        return outcome ? outcome() : defaultValue;
    });
}
var NavigationStaticMock = /** @class */ (function () {
    function NavigationStaticMock() {
        this.responses = {
            navigateTo: new mockresponse_1.MockResponse(),
            openAlertDialog: new mockresponse_1.MockResponse(),
            openConfirmDialog: new mockresponse_1.MockResponse(),
            openErrorDialog: new mockresponse_1.MockResponse(),
            openForm: new mockresponse_1.MockResponse(),
        };
        this.alertDialogCalls = [];
        this.confirmDialogCalls = [];
        this.errorDialogCalls = [];
        this.fileDialogCalls = [];
        this.formCalls = [];
        this.navigateToCalls = [];
        this.urlCalls = [];
        this.webResourceCalls = [];
    }
    NavigationStaticMock.prototype.navigateTo = function (pageInput, navigationOptions) {
        var _this = this;
        var defaultValue = undefined;
        if ((navigationOptions === null || navigationOptions === void 0 ? void 0 : navigationOptions.target) === 2) {
            if (pageInput.pageType === "entityrecord" && !pageInput.entityId) {
                defaultValue = { savedEntityReference: [] };
            }
            else if (pageInput.pageType === "generative") {
                defaultValue = { returnValue: undefined };
            }
        }
        return respond(this.responses.navigateTo, function () { return _this.navigateToCalls.push({ pageInput: pageInput, navigationOptions: navigationOptions }); }, defaultValue);
    };
    NavigationStaticMock.prototype.openAlertDialog = function (alertStrings, alertOptions) {
        var _this = this;
        return respond(this.responses.openAlertDialog, function () { return _this.alertDialogCalls.push({ alertStrings: alertStrings, alertOptions: alertOptions }); }, undefined);
    };
    NavigationStaticMock.prototype.openConfirmDialog = function (confirmStrings, confirmOptions) {
        var _this = this;
        return respond(this.responses.openConfirmDialog, function () { return _this.confirmDialogCalls.push({ confirmStrings: confirmStrings, confirmOptions: confirmOptions }); }, { confirmed: true });
    };
    NavigationStaticMock.prototype.openErrorDialog = function (errorOptions) {
        var _this = this;
        return respond(this.responses.openErrorDialog, function () { return _this.errorDialogCalls.push({ errorOptions: errorOptions }); }, undefined);
    };
    NavigationStaticMock.prototype.openFile = function (file, openFileOptions) {
        this.fileDialogCalls.push({ file: file, openFileOptions: openFileOptions });
    };
    NavigationStaticMock.prototype.openForm = function (entityFormOptions, formParameters) {
        var _this = this;
        var defaultValue = entityFormOptions.useQuickCreateForm ? { savedEntityReference: [] } : undefined;
        return respond(this.responses.openForm, function () { return _this.formCalls.push({ entityFormOptions: entityFormOptions, formParameters: formParameters }); }, defaultValue);
    };
    NavigationStaticMock.prototype.openUrl = function (url, openUrlOptions) {
        this.urlCalls.push({ url: url, openUrlOptions: openUrlOptions });
    };
    NavigationStaticMock.prototype.openWebResource = function (webResourceName, windowOptions, data) {
        this.webResourceCalls.push({ webResourceName: webResourceName, windowOptions: windowOptions, data: data });
    };
    return NavigationStaticMock;
}());
exports.NavigationStaticMock = NavigationStaticMock;
//# sourceMappingURL=navigation.mock.js.map