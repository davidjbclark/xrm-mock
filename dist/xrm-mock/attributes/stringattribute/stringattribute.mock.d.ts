/// <reference types="xrm" />
import { StringControlMock } from "../../controls/stringcontrol/stringcontrol.mock";
import { AttributeMock, IAttributeComponents } from "../attribute/attribute.mock";
export declare class StringAttributeMock extends AttributeMock<StringControlMock, StringAttributeMock, string> implements Xrm.Attributes.StringAttribute {
    static create(name: string, value?: string): StringAttributeMock;
    private static defaultComponents;
    maxLength: number;
    constructor(components: IStringAttributeComponents);
    getAttributeType(): "string";
    getFormat(): Xrm.Attributes.StringAttributeFormat;
    getMaxLength(): number;
    isValid(): boolean;
    setValue(value: string): void;
    private exceedsMaxLength;
}
export interface IStringAttributeComponents extends IAttributeComponents<StringControlMock, StringAttributeMock, string> {
    format?: Xrm.Attributes.StringAttributeFormat;
    maxLength?: number;
}
