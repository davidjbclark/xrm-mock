"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockResponse = void 0;
/** One-off outcomes are consumed in registration order before the persistent outcome. */
var MockResponse = /** @class */ (function () {
    function MockResponse() {
        this.queue = [];
    }
    MockResponse.prototype.resolves = function (value) {
        this.fallback = function () { return value; };
        return this;
    };
    MockResponse.prototype.rejects = function (reason) {
        this.fallback = function () { throw reason; };
        return this;
    };
    MockResponse.prototype.resolvesOnce = function (value) {
        this.queue.push(function () { return value; });
        return this;
    };
    MockResponse.prototype.rejectsOnce = function (reason) {
        this.queue.push(function () { throw reason; });
        return this;
    };
    MockResponse.prototype.reset = function () {
        this.queue.length = 0;
        this.fallback = undefined;
    };
    /** Reserve the outcome now so concurrent calls keep their original order. */
    MockResponse.prototype.take = function () {
        return this.queue.shift() || this.fallback;
    };
    return MockResponse;
}());
exports.MockResponse = MockResponse;
//# sourceMappingURL=mockresponse.js.map