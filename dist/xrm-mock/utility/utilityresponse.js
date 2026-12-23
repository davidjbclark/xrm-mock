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
exports.UtilityResponse = void 0;
var mockresponse_1 = require("../async/mockresponse");
/** A fallback response with additional request-specific outcomes. */
var UtilityResponse = /** @class */ (function (_super) {
    __extends(UtilityResponse, _super);
    function UtilityResponse() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.rules = [];
        return _this;
    }
    /** Matching rules are tried in registration order before the fallback queue. */
    UtilityResponse.prototype.when = function (predicate) {
        var response = new mockresponse_1.MockResponse();
        this.rules.push({ predicate: predicate, response: response });
        return response;
    };
    UtilityResponse.prototype.takeFor = function () {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        for (var _a = 0, _b = this.rules; _a < _b.length; _a++) {
            var rule = _b[_a];
            if (rule.predicate.apply(rule, args)) {
                var outcome = rule.response.take();
                if (outcome)
                    return outcome;
            }
        }
        return this.take();
    };
    UtilityResponse.prototype.reset = function () {
        _super.prototype.reset.call(this);
        this.rules.length = 0;
    };
    return UtilityResponse;
}(mockresponse_1.MockResponse));
exports.UtilityResponse = UtilityResponse;
//# sourceMappingURL=utilityresponse.js.map