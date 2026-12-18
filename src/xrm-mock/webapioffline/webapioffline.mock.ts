import { WebApiResponses } from "../webapi/responses";

export class WebApiOfflineMock implements Xrm.WebApiOffline {

  constructor(public offlineEntities: string[] = [], private responses = new WebApiResponses()) {}

  public isAvailableOffline(entityLogicalName: string): boolean {
    return this.offlineEntities.includes(entityLogicalName);
  }

  public createRecord(entityLogicalName: string, record: any): Xrm.Async.PromiseLike<Xrm.CreateResponse> {
    return this.responses.invoke("createRecord", entityLogicalName, record);
  }

  public deleteRecord(entityLogicalName: string, id: string): Xrm.Async.PromiseLike<string> {
    return this.responses.invoke("deleteRecord", entityLogicalName, id);
  }

  public retrieveRecord(entityLogicalName: string, id: string, options: string): Xrm.Async.PromiseLike<any> {
    return this.responses.invoke("retrieveRecord", entityLogicalName, id, options);
  }

  public retrieveMultipleRecords(entityLogicalName: string, options?: string, maxPageSize?: number): Xrm.Async.PromiseLike<Xrm.RetrieveMultipleResult> {
    return this.responses.invoke("retrieveMultipleRecords", entityLogicalName, options, maxPageSize);
  }

  public updateRecord(entityLogicalName: string, id: string, data: any): Xrm.Async.PromiseLike<any> {
    return this.responses.invoke("updateRecord", entityLogicalName, id, data);
  }
}
