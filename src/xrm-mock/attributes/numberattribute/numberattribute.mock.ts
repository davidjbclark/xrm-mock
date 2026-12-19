import { NumberControlMock } from "../../controls/numbercontrol/numbercontrol.mock";
import { AttributeMock, IAttributeComponents } from "../attribute/attribute.mock";

export class NumberAttributeMock extends AttributeMock<NumberControlMock, NumberAttributeMock, number>
                                 implements Xrm.Attributes.NumberAttribute {

    private static defaultComponents(components: INumberAttributeComponents): INumberAttributeComponents {
        components.format = components.format || "none";
        components.precision = components.precision || 0;
        if (!components.attributeType) {
            components.attributeType = "decimal";
        }
        components.value = components.value === undefined ? null : components.value;
        return components;
    }

    public min: number;
    public max: number;
    public precision: number;

    constructor(components: INumberAttributeComponents) {
        super(NumberAttributeMock.defaultComponents(components));
        this.min = components.min;
        this.max = components.max;
        this.precision = components.precision;
        this.validatePrecision();
    }

    public getAttributeType(): ReturnType<Xrm.Attributes.NumberAttribute["getAttributeType"]> {
        return this.attributeType as ReturnType<Xrm.Attributes.NumberAttribute["getAttributeType"]>;
    }

    public getFormat(): Xrm.Attributes.IntegerAttributeFormat {
        return super.getFormat() as Xrm.Attributes.IntegerAttributeFormat;
    }

    public getMax(): number {
        return this.max;
    }

    public getMin(): number {
        return this.min;
    }

    public getPrecision(): number {
        return this.precision;
    }

    public setPrecision(value: number): void {
        this.precision = value;
    }

    public isValid(): boolean {
        return super.isValid() && !this.getRangeError(this.getValue());
    }

    public setValue(value: number): void {
        const error = this.getRangeError(value);
        if (error) throw new Error(error);
        super.setValue(value);
    }

    private getRangeError(value: number): string | undefined {
        if (value == null) return undefined;
        if (this.min != null && value < this.min) return "value cannot be below the min of " + this.min;
        if (this.max != null && value > this.max) return "value cannot be above the max of " + this.max;
        return undefined;
    }

    private validatePrecision(): void {
        if (this.precision > 10) {
            throw new Error((`precision cannot be greater than 10, but was ${this.precision}`));
        } else if (this.precision < 0) {
            throw new Error((`precision cannot be less than 0, but was ${this.precision}`));
        }
    }
}

export interface INumberAttributeComponents extends IAttributeComponents<NumberControlMock, NumberAttributeMock, number> {
    min?: number;
    max?: number;
    precision?: number;
    format?: Xrm.Attributes.IntegerAttributeFormat;
}
