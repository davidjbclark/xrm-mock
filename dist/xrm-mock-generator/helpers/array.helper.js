"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findIndex = findIndex;
exports.removeHandler = removeHandler;
function findIndex(handlers, handler) {
    return handlers.indexOf(handler);
}
function removeHandler(handlers, handler) {
    var index = findIndex(handlers, handler);
    if (index >= 0)
        handlers.splice(index, 1);
}
//# sourceMappingURL=array.helper.js.map