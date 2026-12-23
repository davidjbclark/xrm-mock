import { getFormItem } from "../formcontext/lookup";

export class PageMock implements Xrm.FormContext {
    public context: Xrm.GlobalContext;
    public data: Xrm.Data;
    public ui: Xrm.Ui;

    constructor(context: Xrm.GlobalContext, formContext: Xrm.FormContext) {
        this.context = context;
        this.data = formContext.data;
        this.ui = formContext.ui;
    }

    public getAttribute<T extends Xrm.Attributes.Attribute>(attributeNameOrIndex: number | string): T | null;
    public getAttribute<T extends Xrm.Attributes.Attribute>(delegateFunction?: Xrm.Collection.MatchingDelegate<T>): T[];

    public getAttribute<T extends Xrm.Attributes.Attribute>(param?: number | string |
        Xrm.Collection.MatchingDelegate<T>): T | Xrm.Attributes.Attribute[] | null {
        return getFormItem(this.data.entity.attributes, param,
                           !arguments.length, false) as T | Xrm.Attributes.Attribute[] | null;
    }

    public getControl<T extends Xrm.Controls.Control>(controlNameOrIndex: string | number): T | null;
    public getControl<T extends Xrm.Controls.Control>(delegateFunction?: Xrm.Collection.MatchingDelegate<Xrm.Controls.Control>): T[];

    public getControl<T extends Xrm.Controls.Control>(param?: number | string |
        Xrm.Collection.MatchingDelegate<T>): T | T[] | null {
        return getFormItem(this.ui.controls, param,
                           !arguments.length || param === undefined || param === null, true) as T | T[] | null;
    }
}
