import { XrmStaticMock } from "./xrmstatic.mock";

export class WindowMock {
    public Xrm: XrmStaticMock;

    constructor(xrm: XrmStaticMock) {
        this.Xrm = xrm;
    }

    public GetGlobalContext(): Xrm.GlobalContext {
        return this.Xrm.Utility?.getGlobalContext() ?? this.Xrm.Page?.context;
    }
}
