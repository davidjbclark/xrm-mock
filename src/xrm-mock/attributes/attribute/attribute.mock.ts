import { XrmMockGenerator } from "../../../xrm-mock-generator/xrm-mock-generator";
import { ItemCollectionMock } from "../../collection/itemcollection/itemcollection.mock";
import { StandardControlMock } from "../../controls/standardcontrol/standardcontrol.mock";
import { EventContextMock } from "../../events/eventcontext/eventcontext.mock";

export type AttributeReturnType = boolean | Date | number | Xrm.LookupValue[] | string | null;

// Keep snapshots outside the public attribute shape, including mutable Date and lookup values.
const savedValues = new WeakMap<Xrm.Attributes.Attribute, AttributeReturnType>();
// An entry marks the column invalid even when setIsValid(false) omits the message.
const validationMessages = new WeakMap<Xrm.Attributes.Attribute, string | undefined>();

function copyValue(value: AttributeReturnType): AttributeReturnType {
    if (value instanceof Date) return new Date(value.getTime());
    if (Array.isArray(value)) return value.map(item => ({ ...item }));
    return value;
}

// Some versions of @types/xrm omit isValid on the base attribute interface.
export function isAttributeValid(attribute: Xrm.Attributes.Attribute & { isValid?(): boolean }): boolean {
    return attribute.isValid?.() ?? true;
}

export function getValidationMessage(attributes: Xrm.Collection.ItemCollection<Xrm.Attributes.Attribute>): string | undefined {
    for (const attribute of attributes.get()) {
        const message = validationMessages.get(attribute);
        if (message) return message;
    }
    return undefined;
}

export function saveAttribute(attribute: Xrm.Attributes.Attribute): void {
    if (!(attribute instanceof AttributeMock)) return;
    if (attribute.getSubmitMode() === "never") {
        refreshAttribute(attribute);
        return;
    }
    savedValues.set(attribute, copyValue(attribute.value));
    attribute.isDirty = false;
}

export function refreshAttribute(attribute: Xrm.Attributes.Attribute, values?: Record<string, AttributeReturnType>): void {
    if (!(attribute instanceof AttributeMock)) return;
    const name = attribute.getName();
    const supplied = values && Object.prototype.hasOwnProperty.call(values, name);
    const value = supplied ? values[name] : savedValues.get(attribute);
    // Use the setter so choice controls also update their selected option.
    attribute.setValue(copyValue(value));
    if (supplied) savedValues.set(attribute, copyValue(value));
    attribute.isDirty = false;
}

export class AttributeMock<TControl extends StandardControlMock<TControl, TAttribute, TValue>,
        TAttribute extends AttributeMock<TControl, TAttribute, TValue>,
        TValue extends AttributeReturnType>
    implements Xrm.Attributes.Attribute {
    public attributeType: Xrm.Attributes.AttributeType;
    public controls: ItemCollectionMock<TControl>;
    public isDirty: boolean;
    public name: string;
    public requiredLevel: Xrm.Attributes.RequirementLevel;
    public submitMode: Xrm.SubmitMode;
    public value: TValue;
    public format: Xrm.Attributes.AttributeFormat;
    public eventHandlers: Xrm.Events.ContextSensitiveHandler[];

    public constructor(components: IAttributeComponents<TControl, TAttribute, TValue>) {
        this.attributeType = components.attributeType || "string";
        this.format = components.format;
        this.name = components.name;
        this.value = components.value;
        savedValues.set(this, copyValue(this.value));
        this.isDirty = components.isDirty === true ? true : false;
        this.requiredLevel = components.requiredLevel || "none";
        this.submitMode = components.submitMode || "dirty";
        this.controls = components.controls || new ItemCollectionMock<TControl>();
        this.eventHandlers = components.eventHandlers || [] as Xrm.Events.ContextSensitiveHandler[];
    }

    public addOnChange(handler: Xrm.Events.ContextSensitiveHandler): void {
        this.eventHandlers.push(handler);
    }

    public fireOnChange(): void {
        if (this.eventHandlers.length) {
            const globalContext = XrmMockGenerator.getEventContext();
            const context = new EventContextMock({
                ...globalContext,
                depth: globalContext.depth ? globalContext.depth + 1 : 1,
                eventSource: this,
            });
            for (const handler of this.eventHandlers) {
                handler.call(this, context);
            }
        }
    }

    public getAttributeType(): Xrm.Attributes.AttributeType {
        return this.attributeType;
    }

    public getFormat(): Xrm.Attributes.AttributeFormat {
        return this.format;
    }

    public getIsDirty(): boolean {
        return this.isDirty;
    }

    public getName(): string {
        return this.name;
    }

    public getParent(): Xrm.Entity {
        throw new Error("getParent not implemented");
    }

    public getRequiredLevel(): Xrm.Attributes.RequirementLevel {
        return this.requiredLevel;
    }

    public getSubmitMode(): Xrm.SubmitMode {
        return this.submitMode;
    }

    public getUserPrivilege(): Xrm.Privilege {
        throw new Error("getUserPrivilege not implemented");
    }

    public removeOnChange(handler: Xrm.Events.ContextSensitiveHandler): void {
        const index: number = this.eventHandlers.indexOf(handler);
        if (index >= 0) this.eventHandlers.splice(index, 1);
    }

    public setRequiredLevel(requirementLevel: Xrm.Attributes.RequirementLevel): void {
        this.requiredLevel = requirementLevel;
    }

    public setSubmitMode(submitMode: Xrm.SubmitMode): void {
        this.submitMode = submitMode;
    }

    public getValue(): TValue {
        return this.value;
    }

    public setValue(value: TValue): void {
        this.value = value;
        this.isDirty = true;
    }

    public isValid(): boolean {
        if (validationMessages.has(this)) return false;
        const controls = this.controls.get();
        const hasError = controls.some(control =>
            control.getNotifications().some(notification => notification.notificationLevel === "ERROR"));
        if (hasError) return false;
        if (this.requiredLevel !== "required") return true;

        const value = this.getValue();
        if (value != null && value !== "") return true;
        return controls.length > 0 && controls.every(control => !control.getVisible() || control.getDisabled());
    }

    public setIsValid(valid: boolean, message?: string): void {
        if (valid) {
            validationMessages.delete(this);
        } else {
            validationMessages.set(this, message);
        }
    }
}

export interface IAttributeComponents<
        TControl extends StandardControlMock<TControl, TAttribute, TValue>,
        TAttribute extends AttributeMock<TControl, TAttribute, TValue>,
        TValue extends AttributeReturnType> {
    attributeType?: Xrm.Attributes.AttributeType;
    controls?: ItemCollectionMock<TControl>;
    eventHandlers?: Xrm.Events.ContextSensitiveHandler[];
    format?: Xrm.Attributes.AttributeFormat;
    isDirty?: boolean;
    name: string;
    requiredLevel?: Xrm.Attributes.RequirementLevel;
    submitMode?: Xrm.SubmitMode;
    value?: TValue | null;
}
