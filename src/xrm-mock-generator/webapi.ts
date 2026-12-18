import { WebApiMock, WebApiOfflineMock, WebApiOnlineMock } from "../xrm-mock/index";
import { WebApiResponses } from "../xrm-mock/webapi/responses";

export default class WebApi extends WebApiResponses {
  public static createApi(clientContext: Xrm.ClientContext, responses = new WebApiResponses()): WebApiMock {
    const offline = new WebApiOfflineMock([], responses);
    const online = new WebApiOnlineMock(offline, responses);
    return new WebApiMock(clientContext, online, offline);
  }
}
