import { XrmMockGenerator } from "../../xrm-mock-generator";
import { isAttributeValid, saveAttribute, shouldSubmit } from "../attributes/attribute/attribute.mock";
import { ItemCollectionMock } from "../collection/itemcollection/itemcollection.mock";
import type { DataMock } from "../data/data.mock";
import { EventContextMock } from "../events/eventcontext/eventcontext.mock";
import { PostSaveEventArgumentsMock } from "../events/postsaveeventarguments.mock";
import { PostSaveEventContextMock } from "../events/postsaveeventcontext.mock";
import { SaveEventArgumentsAsyncMock } from "../events/saveeventargumentsasync.mock";
import { SaveEventContextAsyncMock } from "../events/saveeventcontextasync.mock";

// A legacy save validates the owning form, even though entity.isValid() checks only table columns.
export const entityData = new WeakMap<EntityMock, DataMock>();

function escapeXml(text: string): string {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function lookupXml(name: string, item: Xrm.LookupValue): string {
    return `<${name} typename="${escapeXml(item.entityType)}">${escapeXml(item.id)}</${name}>`;
}

function attributeXml(attribute: Xrm.Attributes.Attribute): string {
    const name = attribute.getName();
    if (attribute.getAttributeType() === "lookup") {
        const lookup = attribute as Xrm.Attributes.LookupAttribute;
        const items = lookup.getValue();
        if (!items?.length) return `<${name} />`;
        if (items.length === 1 && !lookup.getIsPartyList?.()) return lookupXml(name, items[0]);
        const parties = items.map(item => `<activityparty>${lookupXml("partyid", item)}</activityparty>`);
        return `<${name}>${parties.join("")}</${name}>`;
    }
    const value = attribute.getValue();
    if (value == null) return `<${name} />`;
    const text = value instanceof Date ? value.toISOString() : String(value);
    return `<${name}>${escapeXml(text)}</${name}>`;
}

function withSaveTimeout(handler: PromiseLike<void>): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("OnSave handler timed out after 10 seconds")), 10000);
        Promise.resolve(handler).then(resolve, reject).finally(() => clearTimeout(timer));
    });
}

export class EntityMock implements Xrm.Entity {
    public id: string;
    public entityName: string;
    public primaryValue: string;
    public attributes: ItemCollectionMock<Xrm.Attributes.Attribute>;
    public postSaveEventHandlers: Xrm.Events.PostSaveEventHandler[];
    public saveEventHandlers: (Xrm.Events.SaveEventHandler | Xrm.Events.SaveEventHandlerAsync)[];

    constructor(components?: IEntityComponents) {
        components = components ?? {};
        this.id = components.id || "{deadbeef-dead-beef-dead-beefdeadbeaf}";
        this.entityName = components.entityName || "contact";
        this.primaryValue = components.primaryValue || "Default Contact";
        this.attributes = components.attributes ?? new ItemCollectionMock();
        this.postSaveEventHandlers = [];
        this.saveEventHandlers = [];
    }

    public addOnPostSave(handler: Xrm.Events.PostSaveEventHandler): void {
        this.postSaveEventHandlers.push(handler);
    }

    public addOnSave(handler: Xrm.Events.SaveEventHandler | Xrm.Events.SaveEventHandlerAsync): void {
        this.saveEventHandlers.push(handler);
    }

    public getEntityName(): string {
        return this.entityName;
    }

    public getDataXml(): string {
        const fields = this.attributes.get(shouldSubmit);
        return `<${this.entityName}>${fields.map(attributeXml).join("")}</${this.entityName}>`;
    }

    public getEntityReference(): Xrm.LookupValue {
        return {
            entityType: this.entityName,
            id: this.id,
            name: this.primaryValue,
        };
    }

    public getId(): string {
        return this.id;
    }

    public getIsDirty(): boolean {
        let isDirty = false;

        if (this.attributes) {
            for (let i = 0; i < this.attributes.getLength(); i++) {
                const attr = this.attributes.get(i);
                if (attr.getIsDirty()) {
                    isDirty = true;
                    break;
                }
            }
        }
        return isDirty;
    }

    public getPrimaryAttributeValue(): string {
        return this.primaryValue;
    }

    public isValid(): boolean {
        return this.attributes.get().every(isAttributeValid);
    }

    public removeOnPostSave(handler: Xrm.Events.PostSaveEventHandler): void {
        const index: number = this.postSaveEventHandlers.indexOf(handler);

        if (index >= 0) this.postSaveEventHandlers.splice(index, 1);
    }

    public removeOnSave(handler: Xrm.Events.SaveEventHandler | Xrm.Events.SaveEventHandlerAsync): void {
        const index: number = this.saveEventHandlers.indexOf(handler);

        if (index >= 0) this.saveEventHandlers.splice(index, 1);
    }

    public save(saveMode?: Xrm.EntitySaveMode): void {
        const context = this.getSaveContext(saveMode);

        for (const handler of this.saveEventHandlers) {
            context.setDepth(this.saveEventHandlers.indexOf(handler));

            handler(context);
        }

        const data = entityData.get(this) ?? this;
        if (context.getEventArgs().isDefaultPrevented() || !data.isValid()) {
            return;
        }

        this.attributes.forEach(saveAttribute);
        this.firePostSave(context, true);
    }

    /** The modern data.save path waits for handlers before attempting the server operation. */
    public async saveAsync(mode: XrmEnum.SaveMode, event: EventContextMock, commit: () => void,
                           validate?: () => void): Promise<void> {
        let cancelled = false;
        let failure: { reason: unknown } | undefined;
        const pending: Promise<void>[] = [];
        const handlers = this.saveEventHandlers.slice();

        handlers.forEach((handler, depth) => {
            const args = new SaveEventArgumentsAsyncMock(mode);
            if (cancelled) args.preventDefault();
            const context = new SaveEventContextAsyncMock({
                ...event, depth, eventSource: this, eventArgs: args,
            });
            const onError = (reason: unknown) => {
                if (args.preventOnError && !failure) failure = { reason };
            };
            try {
                const result = handler(context);
                if (result && typeof result.then === "function") {
                    const promise = args.asyncTimeoutDisabled || context.asyncTimeoutDisabled
                        ? Promise.resolve(result) : withSaveTimeout(result);
                    pending.push(promise.catch(onError));
                }
            } catch (error) {
                onError(error);
            }
            // preventDefault must be called synchronously. Later handlers still run.
            cancelled = args.isDefaultPrevented();
        });

        await Promise.all(pending);
        if (failure) throw failure.reason;
        if (cancelled) throw new Error("Save prevented by an OnSave handler");
        validate?.();

        try {
            commit();
        } catch (error) {
            this.firePostSave(event, false, error);
            throw error;
        }
        this.firePostSave(event, true);
    }

    private getSaveContext(saveMode: Xrm.EntitySaveMode): SaveEventContextAsyncMock {
        const eventContext = entityData.get(this)?.eventContext ?? XrmMockGenerator.getEventContext() ?? new EventContextMock({});
        let mode: XrmEnum.SaveMode;
        switch (saveMode) {
            case "saveandclose":
                mode = XrmEnum.SaveMode.SaveAndClose;
                break;
            case "saveandnew":
                mode =  XrmEnum.SaveMode.SaveAndNew;
                break;
            default:
                mode = typeof saveMode === "number"
                    ? saveMode
                    : XrmEnum.SaveMode.Save;
                break;
        }

        return new SaveEventContextAsyncMock({
            context: eventContext.context,
            depth: 0,
            saveMode: mode,
            eventSource: eventContext.eventSource,
            formContext: eventContext.formContext,
            sharedVariables: eventContext.sharedVariables
        });
    }

    private firePostSave(event: EventContextMock, success: boolean, error?: object): void {
        if (!this.postSaveEventHandlers.length) return;
        const context = new PostSaveEventContextMock({
            ...event,
            eventSource: this,
            eventArgs: new PostSaveEventArgumentsMock({
                entityReference: success ? this.getEntityReference() : undefined,
                isSaveSuccess: success,
                saveErrorInfo: error,
            }),
        });
        this.postSaveEventHandlers.slice().forEach((handler, depth) => {
            context.setDepth(depth);
            handler(context);
        });
    }
}

export interface IEntityComponents {
    id?: string;
    entityName?: string;
    primaryValue?: string;
    attributes?: ItemCollectionMock<Xrm.Attributes.Attribute>;
}
