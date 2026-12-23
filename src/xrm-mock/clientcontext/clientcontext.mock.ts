export class ClientContextMock implements Xrm.ClientContext {
    public client: Xrm.Client;
    public clientState: Xrm.ClientState;
    public formFactor: XrmEnum.ClientFormFactor;
    public networkAvailable?: boolean;

    constructor(client: Xrm.Client, clientState: Xrm.ClientState, components: IClientContextComponents = {}) {
        this.client = client;
        this.clientState = clientState;
        this.formFactor = components.formFactor ?? (client === "Mobile" ? 2 : 1);
        this.networkAvailable = components.networkAvailable;
    }

    public getClient(): Xrm.Client {
        return this.client;
    }

    public getClientState(): Xrm.ClientState {
        return this.clientState;
    }

    public getFormFactor(): XrmEnum.ClientFormFactor {
        return this.formFactor;
    }

    public isOffline(): boolean {
        return this.clientState === "Offline";
    }

    public isNetworkAvailable(): boolean {
        return this.networkAvailable ?? !this.isOffline();
    }
}

export interface IClientContextComponents {
    formFactor?: XrmEnum.ClientFormFactor;
    networkAvailable?: boolean;
}
