/// <reference types="xrm" />
import * as XrmMock from "../xrm-mock/index";
import Control from "./control";
export type BooleanControlComponent = XrmMock.IAttBooleanControlComponents | XrmMock.IAttBooleanControlComponents[];
export type DateControlComponent = XrmMock.IAttDateControlComponents | XrmMock.IAttDateControlComponents[];
export type LookupControlComponent = XrmMock.IAttLookupControlComponents | XrmMock.IAttLookupControlComponents[];
export type MultiSelectOptionSetControlComponent = XrmMock.IAttMultiSelectOptionSetControlComponents | XrmMock.IAttMultiSelectOptionSetControlComponents[];
export type NumberControlComponent = XrmMock.IAttNumberControlComponents | XrmMock.IAttNumberControlComponents[];
export type OptionSetControlComponent = XrmMock.IAttOptionSetControlComponents | XrmMock.IAttOptionSetControlComponents[];
export type StringControlComponent = XrmMock.IAttStringControlComponents | XrmMock.IAttStringControlComponents[];
export default class Attribute {
    private readonly form?;
    private readonly control;
    constructor(form?: Xrm.FormContext, control?: Control);
    createBoolean(attComponents: XrmMock.IBooleanAttributeComponents, controlComponents?: BooleanControlComponent): XrmMock.BooleanAttributeMock;
    createBoolean(name: string, value?: boolean): XrmMock.BooleanAttributeMock;
    createDate(attComponents: XrmMock.IDateAttributeComponents, controlComponents?: DateControlComponent): XrmMock.DateAttributeMock;
    createDate(name: string, value?: Date): XrmMock.DateAttributeMock;
    createLookup(attComponents: XrmMock.ILookupAttributeComponents, controlComponents?: LookupControlComponent): XrmMock.LookupAttributeMock;
    createLookup(name: string, lookup?: Xrm.LookupValue | Xrm.LookupValue[]): XrmMock.LookupAttributeMock;
    createMultiSelectOptionSet(attComponents: XrmMock.IMultiSelectOptionSetAttributeComponents, controlComponents?: MultiSelectOptionSetControlComponent): XrmMock.MultiSelectOptionSetAttributeMock;
    createMultiSelectOptionSet(name: string, value?: number[] | null, options?: Xrm.OptionSetValue[]): XrmMock.MultiSelectOptionSetAttributeMock;
    createNumber(attComponents: XrmMock.INumberAttributeComponents, controlComponents?: NumberControlComponent): XrmMock.NumberAttributeMock;
    createNumber(name: string, value?: number): XrmMock.NumberAttributeMock;
    createOptionSet(attComponents: XrmMock.IOptionSetAttributeComponents, controlComponents?: OptionSetControlComponent): XrmMock.OptionSetAttributeMock;
    createOptionSet(name: string, value?: string | number | null, options?: Xrm.OptionSetValue[]): XrmMock.OptionSetAttributeMock;
    createString(attComponents: XrmMock.IStringAttributeComponents, controlComponents?: StringControlComponent): XrmMock.StringAttributeMock;
    createString(name: string, value?: string): XrmMock.StringAttributeMock;
    private createOptionSetFromParameters;
    private createOptionSetFromComponents;
    private addAttribute;
    /** Register an attribute and create its controls through a typed factory. */
    private associateAttribute;
    private defaultName;
    private arrayify;
}
