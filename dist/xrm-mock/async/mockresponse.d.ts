/** One-off outcomes are consumed in registration order before the persistent outcome. */
export declare class MockResponse<T> {
    private readonly queue;
    private fallback?;
    resolves(value: T): this;
    rejects(reason: unknown): this;
    resolvesOnce(value: T): this;
    rejectsOnce(reason: unknown): this;
    reset(): void;
    /** Reserve the outcome now so concurrent calls keep their original order. */
    take(): (() => T) | undefined;
}
