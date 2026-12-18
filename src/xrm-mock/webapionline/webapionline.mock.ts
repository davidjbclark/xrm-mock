import { WebApiResponses } from "../webapi/responses";

export class WebApiOnlineMock implements Xrm.WebApiOnline {
  private offline: Xrm.WebApiOffline;

  constructor(offlineCapabilities: Xrm.WebApiOffline, private responses = new WebApiResponses()) {
    this.offline = offlineCapabilities;
  }

  public isAvailableOffline(entityLogicalName: string): boolean {
    return this.offline.isAvailableOffline(entityLogicalName);
  }

  public execute(request: any): Xrm.Async.PromiseLike<Xrm.ExecuteResponse> {
    return this.responses.invoke("execute", request);
  }

  public executeMultiple(request: any[]): Xrm.Async.PromiseLike<Xrm.ExecuteResponse[]> {
    return this.responses.invoke("executeMultiple", request);
  }

  public createRecord(entityLogicalName: string, record: any): Xrm.Async.PromiseLike<Xrm.CreateResponse> {
    return this.offline.createRecord(entityLogicalName, record);
  }

  public deleteRecord(entityLogicalName: string, id: string): Xrm.Async.PromiseLike<string> {
    return this.offline.deleteRecord(entityLogicalName, id);
  }

  public retrieveRecord(entityLogicalName: string, id: string, options: string): Xrm.Async.PromiseLike<any> {
    return this.offline.retrieveRecord(entityLogicalName, id, options);
  }

  public retrieveMultipleRecords(entityLogicalName: string, options?: string, maxPageSize?: number): Xrm.Async.PromiseLike<Xrm.RetrieveMultipleResult> {
    return this.offline.retrieveMultipleRecords(entityLogicalName, options, maxPageSize);
  }

  public updateRecord(entityLogicalName: string, id: string, data: any): Xrm.Async.PromiseLike<any> {
    return this.offline.updateRecord(entityLogicalName, id, data);
  }
}
