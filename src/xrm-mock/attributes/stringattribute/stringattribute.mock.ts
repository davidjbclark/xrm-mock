import { StringControlMock } from "../../controls/stringcontrol/stringcontrol.mock";
import { AttributeMock, IAttributeComponents } from "../attribute/attribute.mock";

export class StringAttributeMock extends AttributeMock<StringControlMock, StringAttributeMock, string>
                                 implements Xrm.Attributes.StringAttribute {

    public static create(name: string, value?: string): StringAttributeMock {
        return new StringAttributeMock({ name, value }  as any as IStringAttributeComponents);
    }

    private static defaultComponents(components: IStringAttributeComponents): IStringAttributeComponents {
        components.attributeType = "string";
        return components;
    }

    public maxLength: number;

    constructor(components: IStringAttributeComponents) {
        super(StringAttributeMock.defaultComponents(components));
        this.format = components.format || "text";
        this.maxLength = components.maxLength || 100;
    }

    public getAttributeType(): "string" {
        return this.attributeType as "string";
    }

    public getFormat(): Xrm.Attributes.StringAttributeFormat {
        return super.getFormat() as Xrm.Attributes.StringAttributeFormat;
    }

    public getMaxLength(): number {
        return this.maxLength;
    }

    public setValue(value: string): void {
        if (value && this.maxLength && value.length > this.maxLength) {
            throw new Error(("value cannot be greater than " + this.maxLength));
        } else {
            super.setValue(value);
        }
    }
}

export interface IStringAttributeComponents extends IAttributeComponents<StringControlMock, StringAttributeMock, string> {
    format?: Xrm.Attributes.StringAttributeFormat;
    maxLength?: number;
}
