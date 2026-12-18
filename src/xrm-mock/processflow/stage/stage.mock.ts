import { ItemCollectionMock } from "../../collection/itemcollection/itemcollection.mock";

type StageSteps = Xrm.ProcessFlow.Step[] & Xrm.Collection.ItemCollection<Xrm.ProcessFlow.Step>;

export class StageMock implements Xrm.ProcessFlow.Stage {
  public id: string;
  public name: string;
  public status: Xrm.ProcessFlow.StageStatus;
  public category: XrmEnum.StageCategory;
  public steps: Xrm.ProcessFlow.Step[];

  constructor(id: string, name: string, status: Xrm.ProcessFlow.StageStatus, category?: XrmEnum.StageCategory,
              steps?: Xrm.ProcessFlow.Step[]) {
      this.id = id;
      this.name = name;
      this.status = status;
      this.category = category;
      this.steps = steps ?? [];
  }

  public getCategory(): { getValue(): XrmEnum.StageCategory } {
      const stageCategory = this.category;
      return {
          getValue(): XrmEnum.StageCategory {
              return stageCategory;
          },
      };
  }

  public getEntityName(): string {
      throw new Error("get entity name not implemented");
  }

  public getId(): string {
      return this.id;
  }

  public getName(): string {
      return this.name;
  }

  public getStatus(): Xrm.ProcessFlow.StageStatus {
      return this.status;
  }

  public getSteps(): StageSteps {
      // Older typings expose the original array. Keep its identity and native array methods.
      if (!("getLength" in this.steps)) {
          const steps = Object.isExtensible(this.steps) ? this.steps : this.steps.slice();
          const collection = new ItemCollectionMock(steps);
          Object.defineProperties(steps, {
              get: { value: collection.get.bind(collection) },
              getLength: { value: collection.getLength.bind(collection) },
          });
          this.steps = steps;
      }
      return this.steps as StageSteps;
  }

  public _setStatus(status: Xrm.ProcessFlow.StageStatus) {
      this.status = status;
  }

  public getNavigationBehavior(): any {
    throw new Error("getNavigationBehavior not implemented");
  }
}
