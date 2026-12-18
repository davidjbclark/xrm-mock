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
Object.defineProperty(exports, "__esModule", { value: true });
var index_1 = require("../xrm-mock/index");
var responses_1 = require("../xrm-mock/webapi/responses");
var WebApi = /** @class */ (function (_super) {
    __extends(WebApi, _super);
    function WebApi() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    WebApi.createApi = function (clientContext, responses) {
        if (responses === void 0) { responses = new responses_1.WebApiResponses(); }
        var offline = new index_1.WebApiOfflineMock([], responses);
        var online = new index_1.WebApiOnlineMock(offline, responses);
        return new index_1.WebApiMock(clientContext, online, offline);
    };
    return WebApi;
}(responses_1.WebApiResponses));
exports.default = WebApi;
//# sourceMappingURL=webapi.js.map