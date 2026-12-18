import { MockResponse } from "../async/mockresponse";
import { XrmPromiseMock } from "../async/xrmpromise/xrmpromise.mock";
import { AttributeMock } from "../attributes/attribute/attribute.mock";
import { EntityMock } from "../entity/entity.mock";
import { EventContextMock } from "../events/eventcontext/eventcontext.mock";
import { ItemCollectionMock } from "../collection/itemcollection/itemcollection.mock";

export class DataMock implements Xrm.Data {
    public eventContext = new EventContextMock({});
    public readonly saveCalls: (Xrm.SaveOptions | undefined)[] = [];
    public readonly responses = { save: new MockResponse<void>() };
    public attributes: ItemCollectionMock<Xrm.Attributes.Attribute>;
    public entity: Xrm.Entity;
    public process: Xrm.ProcessFlow.ProcessManager;
    public loadEventHandlers: Xrm.Events.DataLoadEventHandler[];

    constructor(entity: Xrm.Entity, process?: Xrm.ProcessFlow.ProcessManager) {
        this.attributes = new ItemCollectionMock();
        this.entity = entity;
        this.process = process;
        this.loadEventHandlers = [];
    }

    public refresh(save: boolean): Xrm.Async.PromiseLike<undefined> {
        throw new Error(("refresh not implemented"));
    }

    public save(saveOptions?: Xrm.SaveOptions): Xrm.Async.PromiseLike<undefined> {
        this.saveCalls.push(saveOptions);
        return new XrmPromiseMock(this.performSave(saveOptions));
    }

    private async performSave(options?: Xrm.SaveOptions): Promise<undefined> {
        const commit = () => {
            this.responses.save.take()?.();
            this.entity.attributes.forEach(attribute => {
                if (attribute instanceof AttributeMock) attribute.isDirty = false;
            });
        };
        if (this.entity instanceof EntityMock) {
            await this.entity.saveAsync(options?.saveMode ?? XrmEnum.SaveMode.Save, this.eventContext, commit);
        } else {
            this.entity.save();
            commit();
        }
        return undefined;
    }

    public isValid(): boolean {
        throw new Error(("isValid not implemented"));
    }

    public getIsDirty(): boolean {
        return this.entity.getIsDirty() || this.attributes.get().some(attribute => attribute.getIsDirty());
    }

    public addOnLoad(handler: Xrm.Events.DataLoadEventHandler): void {
        this.loadEventHandlers.push(handler);
    }

    public removeOnLoad(handler: Xrm.Events.ContextSensitiveHandler): void {
        const index: number = this.loadEventHandlers.indexOf(handler);
        this.loadEventHandlers.splice(index);
    }
}
