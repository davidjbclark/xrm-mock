import { ItemCollectionMock } from "../../collection/itemcollection/itemcollection.mock";
import { FormItemMock } from "../formitem/formitem.mock";

export class FormSelectorMock implements Xrm.Controls.FormSelector {
    public items: ItemCollectionMock<FormItemMock>;

    constructor(items: ItemCollectionMock<FormItemMock>) {
        this.items = items;
    }

    public getCurrentItem(): Xrm.Controls.FormItem {
        // The upstream interface omits the documented null result for zero/one forms.
        if (this.items.getLength() < 2) return null;
        return this.items.get().filter((item) => item.currentItem)[0] || null;
    }
}
