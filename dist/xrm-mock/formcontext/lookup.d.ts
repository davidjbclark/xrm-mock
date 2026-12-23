/// <reference types="xrm" />
/** Shared dispatch for form and legacy page collections, preserving their argument rules. */
export declare function getFormItem<T>(collection: Xrm.Collection.ItemCollection<T>, param: number | string | Xrm.Collection.MatchingDelegate<T>, all: boolean, allowEmptyName: boolean): T | T[] | null;
