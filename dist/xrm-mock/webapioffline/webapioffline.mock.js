"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebApiOfflineMock = void 0;
var responses_1 = require("../webapi/responses");
var WebApiOfflineMock = /** @class */ (function () {
    function WebApiOfflineMock(offlineEntities, responses) {
        if (offlineEntities === void 0) { offlineEntities = []; }
        if (responses === void 0) { responses = new responses_1.WebApiResponses(); }
        this.offlineEntities = offlineEntities;
        this.responses = responses;
    }
    WebApiOfflineMock.prototype.isAvailableOffline = function (entityLogicalName) {
        return this.offlineEntities.includes(entityLogicalName);
    };
    WebApiOfflineMock.prototype.createRecord = function (entityLogicalName, record) {
        return this.responses.invoke("createRecord", entityLogicalName, record);
    };
    WebApiOfflineMock.prototype.deleteRecord = function (entityLogicalName, id) {
        return this.responses.invoke("deleteRecord", entityLogicalName, id);
    };
    WebApiOfflineMock.prototype.retrieveRecord = function (entityLogicalName, id, options) {
        return this.responses.invoke("retrieveRecord", entityLogicalName, id, options);
    };
    WebApiOfflineMock.prototype.retrieveMultipleRecords = function (entityLogicalName, options, maxPageSize) {
        return this.responses.invoke("retrieveMultipleRecords", entityLogicalName, options, maxPageSize);
    };
    WebApiOfflineMock.prototype.updateRecord = function (entityLogicalName, id, data) {
        return this.responses.invoke("updateRecord", entityLogicalName, id, data);
    };
    return WebApiOfflineMock;
}());
exports.WebApiOfflineMock = WebApiOfflineMock;
//# sourceMappingURL=webapioffline.mock.js.map