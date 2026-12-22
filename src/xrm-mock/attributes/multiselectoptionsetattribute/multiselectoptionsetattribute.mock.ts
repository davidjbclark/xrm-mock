import { ItemCollectionMock } from "../../collection/itemcollection/itemcollection.mock";
import { MultiSelectOptionSetControlMock } from "../../controls/multiselectoptionsetcontrol/multiselectoptionsetcontrol.mock";
import { OptionSetValueMock } from "../../optionsetvalue/optionsetvalue.mock";
import { AttributeMock, IAttributeComponents } from "../attribute/attribute.mock";

export class MultiSelectOptionSetAttributeMock
    extends AttributeMock<MultiSelectOptionSetControlMock, MultiSelectOptionSetAttributeMock, number[] | null>
    implements Xrm.Attributes.MultiSelectOptionSetAttribute {
    // Older Xrm typings use OptionSetControl here. Keep mock lookups typed as multi-select.
    public declare controls: ItemCollectionMock<MultiSelectOptionSetControlMock> & Xrm.Attributes.MultiSelectOptionSetAttribute["controls"];
    public initialValue: number[] | null;
    public options: OptionSetValueMock[];

    constructor(components: IMultiSelectOptionSetAttributeComponents) {
        const value = components.value?.slice() ?? null;
        super({ ...components, attributeType: "multiselectoptionset", format: components.format ?? "language", value });
        const initial = "initialValue" in components ? components.initialValue : value;
        this.initialValue = initial?.slice() ?? null;
        this.options = components.options
            ? components.options.map(option => new OptionSetValueMock(option.text, option.value))
            : (value ?? []).map(item => new OptionSetValueMock(String(item), item));
    }

    public getAttributeType(): "multiselectoptionset" {
        return "multiselectoptionset";
    }

    public getFormat(): Xrm.Attributes.OptionSetAttributeFormat {
        return super.getFormat() as Xrm.Attributes.OptionSetAttributeFormat;
    }

    public getInitialValue(): number[] | null {
        return this.initialValue?.slice() ?? null;
    }

    public getOption(param: number | string): Xrm.OptionSetValue {
        return this.options.find(option => typeof param === "number" ? option.value === param : option.text === param);
    }

    public getOptions(): Xrm.OptionSetValue[] {
        return this.options;
    }

    public getSelectedOption(): Xrm.OptionSetValue[] {
        return (this.value ?? []).map(value => this.getOption(value)).filter(option => option != null);
    }

    public getText(): string[] {
        const selected = this.getSelectedOption();
        return selected.length ? selected.map(option => option.text) : null;
    }

    public setValue(value: number[] | null): void {
        super.setValue(value?.slice() ?? null);
    }
}

export interface IMultiSelectOptionSetAttributeComponents
    extends IAttributeComponents<MultiSelectOptionSetControlMock, MultiSelectOptionSetAttributeMock, number[] | null> {
    format?: Xrm.Attributes.OptionSetAttributeFormat;
    initialValue?: number[] | null;
    options?: Xrm.OptionSetValue[];
}
