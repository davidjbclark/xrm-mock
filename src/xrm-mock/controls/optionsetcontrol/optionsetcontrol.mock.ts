import { AttributeMock } from "../../attributes/attribute/attribute.mock";
import { OptionSetAttributeMock } from "../../attributes/optionsetattribute/optionsetattribute.mock";
import { OptionSetValueMock } from "../../optionsetvalue/optionsetvalue.mock";
import {
    IAttStandardControlComponents,
    IStandardControlComponents,
    StandardControlMock
} from "../standardcontrol/standardcontrol.mock";

export abstract class ChoiceControlMock<
    TControl extends StandardControlMock<TControl, TAttribute, TValue>,
    TAttribute extends AttributeMock<TControl, TAttribute, TValue> & { options: Xrm.OptionSetValue[] },
    TValue extends number | number[] | null>
    extends StandardControlMock<TControl, TAttribute, TValue> {
    public options: OptionSetValueMock[];

    public addOption(option: Xrm.OptionSetValue, index?: number): void {
        index = index || index === 0
            ? index
            : this.options.length;

        this.options.splice(index, 0, option);
    }

    public clearOptions(): void {
        const length = this.options.length;
        if (length) {
            this.options.splice(0, length);
        }
    }

    public removeOption(value: number): void {
        for (const options of [this.options, this.attribute?.options]) {
            if (!options) continue;
            const index = options.findIndex(option => option.value === value);
            if (index >= 0) options.splice(index, 1);
        }
    }

    public getOptions(): Xrm.OptionSetValue[] {
        return this.options;
    }
}

export class OptionSetControlMock extends ChoiceControlMock<OptionSetControlMock, OptionSetAttributeMock, number>
    implements Xrm.Controls.OptionSetControl {
    constructor(components: IOptionSetControlComponents) {
        super({ ...components, controlType: "optionset" });
        this.options = components.options || [];
    }
}

export interface IOptionSetControlComponents
    extends IStandardControlComponents<OptionSetControlMock, OptionSetAttributeMock, number>,
    IAttOptionSetControlComponents {
    name: string;
}

export interface IAttOptionSetControlComponents
    extends IAttStandardControlComponents<OptionSetControlMock, OptionSetAttributeMock, number> {
    options?: Xrm.OptionSetValue[];
}
