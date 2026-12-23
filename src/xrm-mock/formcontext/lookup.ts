/** Shared dispatch for form and legacy page collections, preserving their argument rules. */
export function getFormItem<T>(collection: Xrm.Collection.ItemCollection<T>,
                               param: number | string | Xrm.Collection.MatchingDelegate<T>,
                               all: boolean, allowEmptyName: boolean): T | T[] | null {
    if (all) {
        return collection.get();
    } else if (typeof param === "string" && (param.length > 0 || allowEmptyName)) {
        return collection.get(param);
    } else if (typeof param === "number") {
        return collection.get(param);
    } else if (typeof param === "function") {
        return collection.get(param);
    }
    throw new Error(`Collection.Get called with unknown parameter type: ${typeof param}`);
}
