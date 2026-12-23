import { ItemCollectionMock } from "../../collection/itemcollection/itemcollection.mock";
import { StandardControlMock } from "../../controls/standardcontrol/standardcontrol.mock";
import { EventContextMock } from "../../events/eventcontext/eventcontext.mock";
import { captureForm, createEvent } from "../../formcontext/formcontext.mock";

export type AttributeReturnType = boolean | Date | number | number[] | Xrm.LookupValue[] | string | null;

// Keep snapshots outside the public attribute shape, including mutable dates, lookups and choices.
const savedValues = new WeakMap<Xrm.Attributes.Attribute, {
    value: AttributeReturnType;
    override?: { value: AttributeReturnType; dirty: boolean };
}>();
// An entry marks the column invalid even when setIsValid(false) omits the message.
const validationMessages = new WeakMap<Xrm.Attributes.Attribute, string | undefined>();

function isSelection(value: number[] | Xrm.LookupValue[]): value is number[] {
    return typeof value[0] === "number";
}

function copyValue(value: AttributeReturnType): AttributeReturnType {
    if (value instanceof Date) return new Date(value.getTime());
    if (Array.isArray(value)) return isSelection(value) ? value.slice() : value.map(item => ({ ...item }));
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

export function isEmpty(value: unknown): boolean {
    return value == null || (Array.isArray(value) && value.length === 0);
}

function sameValue(left: AttributeReturnType, right: AttributeReturnType): boolean {
    if (left === right) return true;
    if (left instanceof Date && right instanceof Date) return left.getTime() === right.getTime();
    if (Array.isArray(left) && Array.isArray(right)) {
        return left.length === right.length && left.every((item, index) => {
            const other = right[index];
            if (typeof item === "number" || typeof other === "number") return item === other;
            return item.id === other.id && item.entityType === other.entityType && item.name === other.name;
        });
    }
    return isEmpty(left) && isEmpty(right);
}

export function shouldSubmit(attribute: Xrm.Attributes.Attribute): boolean {
    const mode = attribute.getSubmitMode();
    return mode === "always" || (mode === "dirty" && attribute.getIsDirty());
}

export function saveAttribute(attribute: Xrm.Attributes.Attribute): void {
    if (!(attribute instanceof AttributeMock)) return;
    if (shouldSubmit(attribute)) {
        savedValues.set(attribute, { value: copyValue(attribute.value) });
    } else if (attribute.getSubmitMode() === "never" || savedValues.get(attribute).override) {
        // Discard unsent edits without replacing untouched Date and lookup objects.
        refreshAttribute(attribute);
    }
}

export function refreshAttribute(attribute: Xrm.Attributes.Attribute, values?: Record<string, AttributeReturnType>): boolean {
    if (!(attribute instanceof AttributeMock)) return false;
    const name = attribute.getName();
    const supplied = values != null && Object.prototype.hasOwnProperty.call(values, name);
    const value = supplied ? values[name] : savedValues.get(attribute).value;
    const changed = supplied && !sameValue(attribute.value, value);
    // Use the setter so choice controls also update their selected option.
    attribute.setValue(copyValue(value));
    if (supplied) savedValues.set(attribute, { value: copyValue(value) });
    return changed;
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
    public userPrivilege: Xrm.Privilege;

    public constructor(components: IAttributeComponents<TControl, TAttribute, TValue>) {
        captureForm(this);
        this.attributeType = components.attributeType || "string";
        this.format = components.format;
        this.name = components.name;
        this.value = components.value;
        savedValues.set(this, { value: copyValue(this.value) });
        // Keep isDirty enumerable for callers that copy mocks, and detect mutable edits on read.
        Object.defineProperty(this, "isDirty", {
            configurable: true,
            enumerable: true,
            get: (): boolean => {
                const saved = savedValues.get(this);
                if (saved.override && !sameValue(this.value, saved.override.value)) saved.override = undefined;
                return saved.override?.dirty ?? !sameValue(this.value, saved.value);
            },
            set: (dirty: boolean): void => {
                savedValues.get(this).override = { value: copyValue(this.value), dirty };
            },
        });
        if (components.isDirty) this.isDirty = true;
        this.requiredLevel = components.requiredLevel || "none";
        this.submitMode = components.submitMode || "dirty";
        this.controls = components.controls || new ItemCollectionMock<TControl>();
        this.eventHandlers = components.eventHandlers || [] as Xrm.Events.ContextSensitiveHandler[];
        this.userPrivilege = components.userPrivilege ?? { canCreate: true, canRead: true, canUpdate: true };
    }

    public addOnChange(handler: Xrm.Events.ContextSensitiveHandler): void {
        this.eventHandlers.push(handler);
    }

    public fireOnChange(): void {
        if (this.eventHandlers.length) {
            const context = new EventContextMock(createEvent(this));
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
        const form = createEvent(this).formContext;
        if (!form) throw new Error("Attribute is not bound to a form.");
        return form.data.entity;
    }

    public getRequiredLevel(): Xrm.Attributes.RequirementLevel {
        return this.requiredLevel;
    }

    public getSubmitMode(): Xrm.SubmitMode {
        return this.submitMode;
    }

    public getUserPrivilege(): Xrm.Privilege {
        return this.userPrivilege;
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
        savedValues.get(this).override = undefined;
    }

    public isValid(): boolean {
        if (validationMessages.has(this)) return false;
        const controls = this.controls.get();
        const hasError = controls.some(control =>
            control.getNotifications().some(notification => notification.notificationLevel === "ERROR"));
        if (hasError) return false;
        if (this.requiredLevel !== "required") return true;

        const value = this.getValue();
        if (!isEmpty(value) && value !== "") return true;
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
    userPrivilege?: Xrm.Privilege;
    value?: TValue | null;
}
