"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.withHandlerTimeout = withHandlerTimeout;
function withHandlerTimeout(event, handler) {
    return new Promise(function (resolve, reject) {
        var timer = setTimeout(function () { return reject(new Error("".concat(event, " handler timed out after 10 seconds"))); }, 10000);
        Promise.resolve(handler).then(resolve, reject).finally(function () { return clearTimeout(timer); });
    });
}
//# sourceMappingURL=handlertimeout.js.map