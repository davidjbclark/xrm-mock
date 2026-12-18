"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebApiResponses = void 0;
var mockresponse_1 = require("../async/mockresponse");
var xrmpromise_mock_1 = require("../async/xrmpromise/xrmpromise.mock");
// Compare JSON payloads without relying on property order. Custom requests can match by identity.
function matches(expected, actual, parents) {
    if (parents === void 0) { parents = new Set(); }
    if (expected === actual)
        return true;
    if (!expected || !actual || typeof expected !== "object" || typeof actual !== "object")
        return false;
    if (parents.has(expected) || Object.getPrototypeOf(expected) !== Object.getPrototypeOf(actual))
        return false;
    if (Array.isArray(expected) ? expected.length !== actual.length : Object.getPrototypeOf(expected) !== Object.prototype) {
        return false;
    }
    var keys = Object.keys(expected);
    parents.add(expected);
    var equal = keys.length === Object.keys(actual).length && keys.every(function (key) {
        return Object.prototype.hasOwnProperty.call(actual, key) && matches(expected[key], actual[key], parents);
    });
    parents.delete(expected);
    return equal;
}
var WebApiResponses = /** @class */ (function () {
    function WebApiResponses() {
        this.calls = [];
        this.rules = [];
        this.createRecord = this.forMethod("createRecord");
        this.deleteRecord = this.forMethod("deleteRecord");
        this.retrieveRecord = this.forMethod("retrieveRecord");
        this.retrieveMultipleRecords = this.forMethod("retrieveMultipleRecords");
        this.updateRecord = this.forMethod("updateRecord");
        this.execute = this.forMethod("execute");
        this.executeMultiple = this.forMethod("executeMultiple");
    }
    WebApiResponses.prototype.reset = function () {
        this.calls.length = 0;
        this.rules.length = 0;
    };
    WebApiResponses.prototype.invoke = function (method) {
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            args[_i - 1] = arguments[_i];
        }
        // The online/offline wrappers forward omitted optional arguments as undefined.
        while (args.length && args[args.length - 1] === undefined)
            args.pop();
        this.calls.push({ method: method, args: args });
        var _loop_1 = function (rule) {
            if (rule.method !== method || !rule.args.every(function (arg, i) { return matches(arg, args[i]); }))
                return "continue";
            var outcome = rule.response.take();
            if (outcome) {
                return { value: new xrmpromise_mock_1.XrmPromiseMock(new Promise(function (resolve) { return resolve(outcome()); })) };
            }
        };
        for (var _a = 0, _b = this.rules; _a < _b.length; _a++) {
            var rule = _b[_a];
            var state_1 = _loop_1(rule);
            if (typeof state_1 === "object")
                return state_1.value;
        }
        throw new Error("WebApi methods not implemented. Consider faking API calls using a tool such as Sinon.JS");
    };
    WebApiResponses.prototype.forMethod = function (method) {
        var _this = this;
        return function () {
            var args = [];
            for (var _i = 0; _i < arguments.length; _i++) {
                args[_i] = arguments[_i];
            }
            var existing = _this.rules.find(function (rule) { return rule.method === method && matches(rule.args, args); });
            if (existing)
                return existing.response;
            var response = new mockresponse_1.MockResponse();
            _this.rules.push({ method: method, args: args, response: response });
            _this.rules.sort(function (a, b) { return b.args.length - a.args.length; });
            return response;
        };
    };
    return WebApiResponses;
}());
exports.WebApiResponses = WebApiResponses;
//# sourceMappingURL=responses.js.map