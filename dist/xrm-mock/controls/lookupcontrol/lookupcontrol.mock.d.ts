/// <reference types="xrm" />
import { LookupAttributeMock } from "../../attributes/lookupattribute/lookupattribute.mock";
import { IAttStandardControlComponents, IStandardControlComponents, StandardControlMock } from "../standardcontrol/standardcontrol.mock";
export declare class LookupControlMock extends StandardControlMock<LookupControlMock, LookupAttributeMock, Xrm.LookupValue[] | null> implements Xrm.Controls.LookupControl {
    private static defaultComponents;
    entityTypes: string[];
    filters: ILookupFilter[];
    onLookupTagHandlers: Xrm.Events.LookupTagClickHandler[];
    preSearchHandlers: Xrm.Events.ContextSensitiveHandler[];
    views: ILookupView[];
    constructor(components: ILookupControlComponents);
    addOnLookupTagClick(handler: Xrm.Events.LookupTagClickHandler): void;
    addPreSearch(handler: Xrm.Events.ContextSensitiveHandler): void;
    addCustomFilter(filter: string, entityLogicalName?: string): void;
    addCustomView(viewId: string, entityName: string, viewDisplayName: string, fetchXml: string, layoutXml: string, isDefault: boolean): void;
    fireOnLookupTagClick(context?: Xrm.Events.LookupTagClickEventContext): Xrm.Events.LookupTagClickEventContext;
    fireOnLookupTagClick(tag: Xrm.TagValue): Xrm.Events.LookupTagClickEventContext;
    firePreSearch(context?: Xrm.Events.EventContext): void;
    getDefaultView(): string;
    getEntityTypes(): string[];
    setEntityTypes(entityLogicalNames: string[]): void;
    removeOnLookupTagClick(handler: Xrm.Events.LookupTagClickHandler): void;
    removePreSearch(handler: Xrm.Events.ContextSensitiveHandler): void;
    setDefaultView(viewGuid: string): void;
}
export interface ILookupControlComponents extends IStandardControlComponents<LookupControlMock, LookupAttributeMock, Xrm.LookupValue[] | null>, IAttLookupControlComponents {
    name: string;
}
export interface IAttLookupControlComponents extends IAttStandardControlComponents<LookupControlMock, LookupAttributeMock, Xrm.LookupValue[] | null> {
    entityTypes?: string[];
    filters?: ILookupFilter[];
    views?: ILookupView[];
    onLookupTagHandlers?: Xrm.Events.LookupTagClickHandler[];
    preSearchHandlers?: Xrm.Events.ContextSensitiveHandler[];
}
export interface ILookupFilter {
    filter: string;
    entityLogicalName?: string;
}
export interface ILookupView {
    viewId: string;
    entityName: string;
    viewDisplayName: string;
    fetchXml: string;
    layoutXml: string;
    isDefault: boolean;
}
