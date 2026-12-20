const itemBindings = new WeakMap<object, (item: unknown) => void>();

// Bind both seeded items and later additions. A second view of the collection keeps its first owner.
export function bindItems<T>(collection: Xrm.Collection.ItemCollection<T>, bind: (item: T) => void): void {
    if (itemBindings.has(collection)) return;
    collection.forEach(bind);
    itemBindings.set(collection, bind);
}

export class ItemCollectionMock<T> implements Xrm.Collection.ItemCollection<T> {
    public itemCollection: T[];

    constructor(itemCollection?: T[]) {
        this.itemCollection = itemCollection || [];
    }

    public forEach(delegate: Xrm.Collection.IterativeDelegate<T>): void {
        this.itemCollection.map(delegate);
    }

    public get(delegate: Xrm.Collection.MatchingDelegate<T>): T[];
    public get(item: number | string): T;
    public get(): T[];
    public get(param?: string | number | Xrm.Collection.MatchingDelegate<T> | T[]): T | T[] {
        if (param === undefined || param === null) {
            return (this.itemCollection as T[]);
        } else if (typeof param === "string") {
            let attribute: T;

            for (const item of this.itemCollection as any) {
                if (item.getName !== undefined && item.getName() === param) {
                    attribute = item;
                    break;
                } else if (item.getId !== undefined && item.getId() === param) {
                    attribute = item;
                    break;
                }
            }

            return attribute || null;
        } else if (typeof param === "number") {
            return this.itemCollection[param] || null;
        } else {
            return this.itemCollection.filter(param as Xrm.Collection.MatchingDelegate<T>);
        }
    }

    public getLength(): number {
        return this.itemCollection.length;
    }

    public push(item: T): void {
        this.itemCollection.push(item);
        itemBindings.get(this)?.(item);
    }
}
