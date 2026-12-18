/// <reference types="xrm" />
import { WebApiResponses } from "../webapi/responses";
export declare class WebApiOfflineMock implements Xrm.WebApiOffline {
    offlineEntities: string[];
    private responses;
    constructor(offlineEntities?: string[], responses?: WebApiResponses);
    isAvailableOffline(entityLogicalName: string): boolean;
    createRecord(entityLogicalName: string, record: any): Xrm.Async.PromiseLike<Xrm.CreateResponse>;
    deleteRecord(entityLogicalName: string, id: string): Xrm.Async.PromiseLike<string>;
    retrieveRecord(entityLogicalName: string, id: string, options: string): Xrm.Async.PromiseLike<any>;
    retrieveMultipleRecords(entityLogicalName: string, options?: string, maxPageSize?: number): Xrm.Async.PromiseLike<Xrm.RetrieveMultipleResult>;
    updateRecord(entityLogicalName: string, id: string, data: any): Xrm.Async.PromiseLike<any>;
}
