/** One-off outcomes are consumed in registration order before the persistent outcome. */
export class MockResponse<T> {
    private readonly queue: (() => T)[] = [];
    private fallback?: () => T;

    public resolves(value: T): this {
        this.fallback = () => value;
        return this;
    }

    public rejects(reason: unknown): this {
        this.fallback = () => { throw reason; };
        return this;
    }

    public resolvesOnce(value: T): this {
        this.queue.push(() => value);
        return this;
    }

    public rejectsOnce(reason: unknown): this {
        this.queue.push(() => { throw reason; });
        return this;
    }

    public reset(): void {
        this.queue.length = 0;
        this.fallback = undefined;
    }

    /** Reserve the outcome now so concurrent calls keep their original order. */
    public take(): (() => T) | undefined {
        return this.queue.shift() || this.fallback;
    }
}
