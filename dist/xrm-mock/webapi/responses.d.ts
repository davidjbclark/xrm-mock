/// <reference types="xrm" />
import { MockResponse } from "../async/mockresponse";
interface Results {
    createRecord: Xrm.CreateResponse;
    deleteRecord: string | Xrm.LookupValue;
    retrieveRecord: Record<string, any>;
    retrieveMultipleRecords: {
        entities: any[];
        nextLink?: string;
        fetchXmlPagingCookie?: string;
    };
    updateRecord: Xrm.UpdateResponse;
    execute: Partial<Xrm.ExecuteResponse>;
    executeMultiple: Partial<Xrm.ExecuteResponse>[];
}
type Method = keyof Results;
type Args<K extends Method> = Parameters<Xrm.WebApiOnline[K]>;
export type WebApiCall = {
    [K in Method]: {
        method: K;
        args: Args<K>;
    };
}[Method];
export declare class WebApiResponses {
    readonly calls: WebApiCall[];
    private readonly rules;
    readonly createRecord: (entityLogicalName?: string, record?: any) => MockResponse<Xrm.CreateResponse>;
    readonly deleteRecord: (entityLogicalName?: string, id?: string) => MockResponse<string | Xrm.LookupValue>;
    readonly retrieveRecord: (entityLogicalName?: string, id?: string, options?: string) => MockResponse<Record<string, any>>;
    readonly retrieveMultipleRecords: (entityLogicalName?: string, options?: string, maxPageSize?: number) => MockResponse<{
        entities: any[];
        nextLink?: string;
        fetchXmlPagingCookie?: string;
    }>;
    readonly updateRecord: (entityLogicalName?: string, id?: string, data?: any) => MockResponse<Xrm.UpdateResponse>;
    readonly execute: (request?: any) => MockResponse<Partial<Xrm.ExecuteResponse>>;
    readonly executeMultiple: (request?: any[]) => MockResponse<Partial<Xrm.ExecuteResponse>[]>;
    reset(): void;
    invoke<K extends Method>(method: K, ...args: Args<K>): ReturnType<Xrm.WebApiOnline[K]>;
    private forMethod;
}
export {};
