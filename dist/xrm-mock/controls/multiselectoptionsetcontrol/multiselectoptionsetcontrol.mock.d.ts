/// <reference types="xrm" />
import { MultiSelectOptionSetAttributeMock } from "../../attributes/multiselectoptionsetattribute/multiselectoptionsetattribute.mock";
import { ChoiceControlMock } from "../optionsetcontrol/optionsetcontrol.mock";
import { IAttStandardControlComponents, IStandardControlComponents } from "../standardcontrol/standardcontrol.mock";
export declare class MultiSelectOptionSetControlMock extends ChoiceControlMock<MultiSelectOptionSetControlMock, MultiSelectOptionSetAttributeMock, number[] | null> implements Xrm.Controls.MultiSelectOptionSetControl {
    constructor(components: IMultiSelectOptionSetControlComponents);
}
export interface IMultiSelectOptionSetControlComponents extends IStandardControlComponents<MultiSelectOptionSetControlMock, MultiSelectOptionSetAttributeMock, number[] | null>, IAttMultiSelectOptionSetControlComponents {
    name: string;
}
export interface IAttMultiSelectOptionSetControlComponents extends IAttStandardControlComponents<MultiSelectOptionSetControlMock, MultiSelectOptionSetAttributeMock, number[] | null> {
    options?: Xrm.OptionSetValue[];
}
