/// <reference types="xrm" />
import { WebApiMock } from "../xrm-mock/index";
import { WebApiResponses } from "../xrm-mock/webapi/responses";
export default class WebApi extends WebApiResponses {
    static createApi(clientContext: Xrm.ClientContext, responses?: WebApiResponses): WebApiMock;
}
