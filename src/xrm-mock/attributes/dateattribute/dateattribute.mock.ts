import { DateControlMock } from "../../controls/datecontrol/datecontrol.mock";
import { AttributeMock, IAttributeComponents } from "../attribute/attribute.mock";

export class DateAttributeMock extends AttributeMock<DateControlMock, DateAttributeMock, Date>
                               implements Xrm.Attributes.DateAttribute {
    public static create(name: string, value?: Date): DateAttributeMock {
        return new DateAttributeMock({ name, value });
    }

    private static defaultComponents(components: IDateAttributeComponents): IDateAttributeComponents {
        if (!components.format) {
            components.format = "date";
        }
        components.attributeType = "datetime";
        components.value = components.value === undefined ? null : components.value;
        return components;
    }

    constructor(components: IDateAttributeComponents) {
        super(DateAttributeMock.defaultComponents(components));
    }

    public getAttributeType(): "datetime" {
        return this.attributeType as "datetime";
    }

    public getFormat(): Xrm.Attributes.DateAttributeFormat {
        return super.getFormat() as Xrm.Attributes.DateAttributeFormat;
    }
}

export interface IDateAttributeComponents extends IAttributeComponents<DateControlMock, DateAttributeMock, Date>  {
    format?: Xrm.Attributes.DateAttributeFormat;
}
