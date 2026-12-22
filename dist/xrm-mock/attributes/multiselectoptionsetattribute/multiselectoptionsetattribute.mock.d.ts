/// <reference types="xrm" />
import { ItemCollectionMock } from "../../collection/itemcollection/itemcollection.mock";
import { MultiSelectOptionSetControlMock } from "../../controls/multiselectoptionsetcontrol/multiselectoptionsetcontrol.mock";
import { OptionSetValueMock } from "../../optionsetvalue/optionsetvalue.mock";
import { AttributeMock, IAttributeComponents } from "../attribute/attribute.mock";
export declare class MultiSelectOptionSetAttributeMock extends AttributeMock<MultiSelectOptionSetControlMock, MultiSelectOptionSetAttributeMock, number[] | null> implements Xrm.Attributes.MultiSelectOptionSetAttribute {
    controls: ItemCollectionMock<MultiSelectOptionSetControlMock> & Xrm.Attributes.MultiSelectOptionSetAttribute["controls"];
    initialValue: number[] | null;
    options: OptionSetValueMock[];
    constructor(components: IMultiSelectOptionSetAttributeComponents);
    getAttributeType(): "multiselectoptionset";
    getFormat(): Xrm.Attributes.OptionSetAttributeFormat;
    getInitialValue(): number[] | null;
    getOption(param: number | string): Xrm.OptionSetValue;
    getOptions(): Xrm.OptionSetValue[];
    getSelectedOption(): Xrm.OptionSetValue[];
    getText(): string[];
    setValue(value: number[] | null): void;
}
export interface IMultiSelectOptionSetAttributeComponents extends IAttributeComponents<MultiSelectOptionSetControlMock, MultiSelectOptionSetAttributeMock, number[] | null> {
    format?: Xrm.Attributes.OptionSetAttributeFormat;
    initialValue?: number[] | null;
    options?: Xrm.OptionSetValue[];
}
