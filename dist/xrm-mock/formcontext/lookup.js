"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFormItem = getFormItem;
/** Shared dispatch for form and legacy page collections, preserving their argument rules. */
function getFormItem(collection, param, all, allowEmptyName) {
    if (all) {
        return collection.get();
    }
    else if (typeof param === "string" && (param.length > 0 || allowEmptyName)) {
        return collection.get(param);
    }
    else if (typeof param === "number") {
        return collection.get(param);
    }
    else if (typeof param === "function") {
        return collection.get(param);
    }
    throw new Error("Collection.Get called with unknown parameter type: ".concat(typeof param));
}
//# sourceMappingURL=lookup.js.map