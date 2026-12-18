"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findIndex = findIndex;
function findIndex(handlers, handler) {
    return handlers.findIndex(function (item) { return item.name === handler.name; });
}
//# sourceMappingURL=array.helper.js.map