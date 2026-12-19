/// <reference types="xrm" />
import { ItemCollectionMock } from "../collection/itemcollection/itemcollection.mock";
import type { DataMock } from "../data/data.mock";
import { EventContextMock } from "../events/eventcontext/eventcontext.mock";
export declare const entityData: WeakMap<EntityMock, DataMock>;
export declare class EntityMock implements Xrm.Entity {
    id: string;
    entityName: string;
    primaryValue: string;
    attributes: ItemCollectionMock<Xrm.Attributes.Attribute>;
    postSaveEventHandlers: Xrm.Events.PostSaveEventHandler[];
    saveEventHandlers: (Xrm.Events.SaveEventHandler | Xrm.Events.SaveEventHandlerAsync)[];
    constructor(components?: IEntityComponents);
    addOnPostSave(handler: Xrm.Events.PostSaveEventHandler): void;
    addOnSave(handler: Xrm.Events.SaveEventHandler | Xrm.Events.SaveEventHandlerAsync): void;
    getEntityName(): string;
    getDataXml(): string;
    getEntityReference(): Xrm.LookupValue;
    getId(): string;
    getIsDirty(): boolean;
    getPrimaryAttributeValue(): string;
    isValid(): boolean;
    removeOnPostSave(handler: Xrm.Events.PostSaveEventHandler): void;
    removeOnSave(handler: Xrm.Events.SaveEventHandler | Xrm.Events.SaveEventHandlerAsync): void;
    save(saveMode?: Xrm.EntitySaveMode): void;
    /** The modern data.save path waits for handlers before attempting the server operation. */
    saveAsync(mode: XrmEnum.SaveMode, event: EventContextMock, commit: () => void, validate?: () => void): Promise<void>;
    private getSaveContext;
    private firePostSave;
}
export interface IEntityComponents {
    id?: string;
    entityName?: string;
    primaryValue?: string;
    attributes?: ItemCollectionMock<Xrm.Attributes.Attribute>;
}
