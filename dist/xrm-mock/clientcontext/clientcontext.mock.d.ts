/// <reference types="xrm" />
export declare class ClientContextMock implements Xrm.ClientContext {
    client: Xrm.Client;
    clientState: Xrm.ClientState;
    formFactor: XrmEnum.ClientFormFactor;
    networkAvailable?: boolean;
    constructor(client: Xrm.Client, clientState: Xrm.ClientState, components?: IClientContextComponents);
    getClient(): Xrm.Client;
    getClientState(): Xrm.ClientState;
    getFormFactor(): XrmEnum.ClientFormFactor;
    isOffline(): boolean;
    isNetworkAvailable(): boolean;
}
export interface IClientContextComponents {
    formFactor?: XrmEnum.ClientFormFactor;
    networkAvailable?: boolean;
}
