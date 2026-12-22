/// <reference types="xrm" />
import { AttributeMock } from "../../attributes/attribute/attribute.mock";
import { OptionSetAttributeMock } from "../../attributes/optionsetattribute/optionsetattribute.mock";
import { OptionSetValueMock } from "../../optionsetvalue/optionsetvalue.mock";
import { IAttStandardControlComponents, IStandardControlComponents, StandardControlMock } from "../standardcontrol/standardcontrol.mock";
export declare abstract class ChoiceControlMock<TControl extends StandardControlMock<TControl, TAttribute, TValue>, TAttribute extends AttributeMock<TControl, TAttribute, TValue> & {
    options: Xrm.OptionSetValue[];
}, TValue extends number | number[] | null> extends StandardControlMock<TControl, TAttribute, TValue> {
    options: OptionSetValueMock[];
    addOption(option: Xrm.OptionSetValue, index?: number): void;
    clearOptions(): void;
    removeOption(value: number): void;
    getOptions(): Xrm.OptionSetValue[];
}
export declare class OptionSetControlMock extends ChoiceControlMock<OptionSetControlMock, OptionSetAttributeMock, number> implements Xrm.Controls.OptionSetControl {
    constructor(components: IOptionSetControlComponents);
}
export interface IOptionSetControlComponents extends IStandardControlComponents<OptionSetControlMock, OptionSetAttributeMock, number>, IAttOptionSetControlComponents {
    name: string;
}
export interface IAttOptionSetControlComponents extends IAttStandardControlComponents<OptionSetControlMock, OptionSetAttributeMock, number> {
    options?: Xrm.OptionSetValue[];
}
