/// <reference types="xrm" />
import { MockResponse } from "../async/mockresponse";
import { AttributeReturnType } from "../attributes/attribute/attribute.mock";
import { ItemCollectionMock } from "../collection/itemcollection/itemcollection.mock";
import { EventContextMock } from "../events/eventcontext/eventcontext.mock";
export declare class DataMock implements Xrm.Data {
    eventContext: EventContextMock;
    readonly saveCalls: (Xrm.SaveOptions | undefined)[];
    readonly refreshCalls: boolean[];
    readonly responses: {
        save: MockResponse<void>;
        refresh: MockResponse<void | Record<string, AttributeReturnType>>;
    };
    attributes: ItemCollectionMock<Xrm.Attributes.Attribute>;
    entity: Xrm.Entity;
    process: Xrm.ProcessFlow.ProcessManager;
    loadEventHandlers: Xrm.Events.DataLoadEventHandler[];
    constructor(entity: Xrm.Entity, process?: Xrm.ProcessFlow.ProcessManager);
    refresh(save: boolean): Xrm.Async.PromiseLike<undefined>;
    private performRefresh;
    save(saveOptions?: Xrm.SaveOptions): Xrm.Async.PromiseLike<undefined>;
    private performSave;
    private createEvent;
    fireInitialLoad(formContext?: Xrm.FormContext): Promise<void>;
    private fireOnLoad;
    private createLoadEvent;
    isValid(): boolean;
    getIsDirty(): boolean;
    addOnLoad(handler: Xrm.Events.DataLoadEventHandler): void;
    removeOnLoad(handler: Xrm.Events.ContextSensitiveHandler): void;
}
