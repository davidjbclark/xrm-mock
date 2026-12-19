export class FormItemMock implements Xrm.Controls.FormItem {
  public id: string;
  public label: string;
  public formType: XrmEnum.FormType;
  public currentItem: boolean;
  private visible = true;

  constructor(components: IFormItemComponents) {
     this.id = components.id;
     this.label = components.label;
     this.formType = components.formType;
     this.currentItem = components.currentItem;
  }

  public getId(): string {
      return this.id;
  }

  public getLabel(): string {
      return this.label;
  }

  public navigate(): void {
      throw new Error("Form navigation not implemented.");
  }

  public getVisible(): boolean {
    return this.visible;
  }

  public setVisible(value: boolean): boolean {
    this.visible = value;
    return this.visible;
  }
}

export interface IFormItemComponents {
  id: string;
  label: string;
  formType?: XrmEnum.FormType;
  currentItem?: boolean;
}
