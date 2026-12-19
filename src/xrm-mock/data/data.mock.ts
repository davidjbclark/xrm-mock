import { MockResponse } from "../async/mockresponse";
import { XrmPromiseMock } from "../async/xrmpromise/xrmpromise.mock";
import {
    AttributeReturnType, getValidationMessage, isAttributeValid, refreshAttribute, saveAttribute,
} from "../attributes/attribute/attribute.mock";
import { ItemCollectionMock } from "../collection/itemcollection/itemcollection.mock";
import { entityData, EntityMock } from "../entity/entity.mock";
import { EventContextMock } from "../events/eventcontext/eventcontext.mock";
import { EventContextWithEventArgsMock } from "../events/eventcontextwitheventargs.mock";
import { ProcessManagerMock } from "../processflow/processmanager/processmanager.mock";

export class DataMock implements Xrm.Data {
    public eventContext = new EventContextMock({});
    public readonly saveCalls: (Xrm.SaveOptions | undefined)[] = [];
    public readonly refreshCalls: boolean[] = [];
    public readonly responses = {
        save: new MockResponse<void>(),
        refresh: new MockResponse<Record<string, AttributeReturnType> | void>(),
    };
    public attributes: ItemCollectionMock<Xrm.Attributes.Attribute>;
    public entity: Xrm.Entity;
    public process: Xrm.ProcessFlow.ProcessManager;
    public loadEventHandlers: Xrm.Events.DataLoadEventHandler[];

    constructor(entity: Xrm.Entity, process?: Xrm.ProcessFlow.ProcessManager) {
        this.attributes = new ItemCollectionMock();
        this.entity = entity;
        if (entity instanceof EntityMock) entityData.set(entity, this);
        this.process = process ?? new ProcessManagerMock([]);
        this.loadEventHandlers = [];
    }

    public refresh(save: boolean): Xrm.Async.PromiseLike<undefined> {
        this.refreshCalls.push(save);
        return new XrmPromiseMock(this.performRefresh(save));
    }

    private async performRefresh(save: boolean): Promise<undefined> {
        if (save && this.getIsDirty()) {
            await this.performSave(undefined, false);
        } else {
            await Promise.resolve();
        }
        const values = this.responses.refresh.take()?.() || undefined;
        const changed: Xrm.Attributes.Attribute[] = [];
        const refresh = (attribute: Xrm.Attributes.Attribute) => {
            if (refreshAttribute(attribute, values)) changed.push(attribute);
        };
        this.entity.attributes.forEach(refresh);
        this.attributes.forEach(refresh);
        // Handlers see the full response and can edit other fields without losing their changes.
        changed.forEach(attribute => attribute.fireOnChange());
        this.fireOnLoad(XrmEnum.FormDataLoadState.Refresh);
        return undefined;
    }

    public save(saveOptions?: Xrm.SaveOptions): Xrm.Async.PromiseLike<undefined> {
        return new XrmPromiseMock(this.performSave(saveOptions, true));
    }

    private async performSave(options: Xrm.SaveOptions | undefined, notifyLoad: boolean): Promise<undefined> {
        this.saveCalls.push(options);
        const validate = () => {
            if (this.isValid()) return;
            const message = getValidationMessage(this.entity.attributes) ?? getValidationMessage(this.attributes);
            throw new Error(message ? `Cannot save invalid form data. ${message}` : "Cannot save invalid form data");
        };
        const commit = () => {
            this.responses.save.take()?.();
            this.entity.attributes.forEach(saveAttribute);
            this.attributes.forEach(saveAttribute);
        };
        if (this.entity instanceof EntityMock) {
            await this.entity.saveAsync(options?.saveMode ?? XrmEnum.SaveMode.Save, this.createEvent(), commit, validate);
        } else {
            validate();
            this.entity.save();
            commit();
        }
        if (notifyLoad) this.fireOnLoad(XrmEnum.FormDataLoadState.Save);
        return undefined;
    }

    private createEvent(): EventContextMock {
        return new EventContextMock({
            ...this.eventContext,
            sharedVariables: { ...this.eventContext.sharedVariables },
        });
    }

    public async fireInitialLoad(formContext = this.eventContext.formContext): Promise<void> {
        const event = this.createEvent();
        event.formContext = formContext;
        // Capture synchronous throws as rejections so earlier promises still reach Promise.all.
        await Promise.all(this.loadEventHandlers.slice().map(async (handler, depth) =>
            handler(this.createLoadEvent(event, depth, XrmEnum.FormDataLoadState.InitialLoad))));
    }

    private fireOnLoad(state: XrmEnum.FormDataLoadState): void {
        const event = this.createEvent();
        this.loadEventHandlers.slice().forEach((handler, depth) => handler(this.createLoadEvent(event, depth, state)));
    }

    private createLoadEvent(event: EventContextMock, depth: number,
                            state: XrmEnum.FormDataLoadState): Xrm.Events.DataLoadEventContext {
        return new EventContextWithEventArgsMock<Xrm.Events.DataLoadEventArguments>({
            ...event,
            depth,
            eventSource: this.entity,
            eventArgs: { getDataLoadState: () => state },
        });
    }

    public isValid(): boolean {
        return this.entity.isValid() && this.attributes.get().every(isAttributeValid);
    }

    public getIsDirty(): boolean {
        return this.entity.getIsDirty() || this.attributes.get().some(attribute => attribute.getIsDirty());
    }

    public addOnLoad(handler: Xrm.Events.DataLoadEventHandler): void {
        this.loadEventHandlers.push(handler);
    }

    public removeOnLoad(handler: Xrm.Events.ContextSensitiveHandler): void {
        const index: number = this.loadEventHandlers.indexOf(handler);
        if (index >= 0) this.loadEventHandlers.splice(index, 1);
    }
}
