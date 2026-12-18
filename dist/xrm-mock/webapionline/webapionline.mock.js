"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebApiOnlineMock = void 0;
var responses_1 = require("../webapi/responses");
var WebApiOnlineMock = /** @class */ (function () {
    function WebApiOnlineMock(offlineCapabilities, responses) {
        if (responses === void 0) { responses = new responses_1.WebApiResponses(); }
        this.responses = responses;
        this.offline = offlineCapabilities;
    }
    WebApiOnlineMock.prototype.isAvailableOffline = function (entityLogicalName) {
        return this.offline.isAvailableOffline(entityLogicalName);
    };
    WebApiOnlineMock.prototype.execute = function (request) {
        return this.responses.invoke("execute", request);
    };
    WebApiOnlineMock.prototype.executeMultiple = function (request) {
        return this.responses.invoke("executeMultiple", request);
    };
    WebApiOnlineMock.prototype.createRecord = function (entityLogicalName, record) {
        return this.offline.createRecord(entityLogicalName, record);
    };
    WebApiOnlineMock.prototype.deleteRecord = function (entityLogicalName, id) {
        return this.offline.deleteRecord(entityLogicalName, id);
    };
    WebApiOnlineMock.prototype.retrieveRecord = function (entityLogicalName, id, options) {
        return this.offline.retrieveRecord(entityLogicalName, id, options);
    };
    WebApiOnlineMock.prototype.retrieveMultipleRecords = function (entityLogicalName, options, maxPageSize) {
        return this.offline.retrieveMultipleRecords(entityLogicalName, options, maxPageSize);
    };
    WebApiOnlineMock.prototype.updateRecord = function (entityLogicalName, id, data) {
        return this.offline.updateRecord(entityLogicalName, id, data);
    };
    return WebApiOnlineMock;
}());
exports.WebApiOnlineMock = WebApiOnlineMock;
//# sourceMappingURL=webapionline.mock.js.map