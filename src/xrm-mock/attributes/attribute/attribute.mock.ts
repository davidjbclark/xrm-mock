import { XrmMockGenerator } from "../../../xrm-mock-generator/xrm-mock-generator";
import { ItemCollectionMock } from "../../collection/itemcollection/itemcollection.mock";
import { StandardControlMock } from "../../controls/standardcontrol/standardcontrol.mock";
import { EventContextMock } from "../../events/eventcontext/eventcontext.mock";

export type AttributeReturnType = boolean | Date | number | Xrm.LookupValue[] | string | null;

// Keep snapshots outside the public attribute shape, including mutable Date and lookup values.
const savedValues = new WeakMap<Xrm.Attributes.Attribute, {
    value: AttributeReturnType;
    dirtyOverride?: boolean;
}>();

function copyValue(value: AttributeReturnType): AttributeReturnType {
    if (value instanceof Date) return new Date(value.getTime());
    if (Array.isArray(value)) return value.map(item => ({ ...item }));
    return value;
}

function isEmpty(value: AttributeReturnType): boolean {
    return value == null || (Array.isArray(value) && value.length === 0);
}

function sameValue(left: AttributeReturnType, right: AttributeReturnType): boolean {
    if (left === right) return true;
    if (left instanceof Date && right instanceof Date) return left.getTime() === right.getTime();
    if (Array.isArray(left) && Array.isArray(right)) {
        return left.length === right.length && left.every((item, index) => {
            const other = right[index];
            return item.id === other.id && item.entityType === other.entityType && item.name === other.name;
        });
    }
    return isEmpty(left) && isEmpty(right);
}

export function saveAttribute(attribute: Xrm.Attributes.Attribute): void {
    if (!(attribute instanceof AttributeMock)) return;
    if (attribute.getSubmitMode() === "never") {
        refreshAttribute(attribute);
        return;
    }
    savedValues.set(attribute, { value: copyValue(attribute.value) });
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
        savedValues.set(this, { value: copyValue(this.value), dirtyOverride: components.isDirty || undefined });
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

    // Compare on read because callers can edit a Date or a lookup returned by getValue().
    public get isDirty(): boolean {
        const saved = savedValues.get(this);
        return saved.dirtyOverride ?? !sameValue(this.value, saved.value);
    }

    public set isDirty(dirty: boolean) {
        savedValues.get(this).dirtyOverride = dirty;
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
        savedValues.get(this).dirtyOverride = undefined;
    }

    public isValid(): boolean {
        throw new Error("isValid not implemented");
    }

    public setIsValid(valid: boolean, message: string): void {
        throw new Error("setIsValid not implemented");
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
