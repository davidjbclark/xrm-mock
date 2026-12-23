import { MockResponse } from "../async/mockresponse";

/** A fallback response with additional request-specific outcomes. */
export class UtilityResponse<Args extends unknown[], Result> extends MockResponse<Result> {
    private readonly rules: { predicate: (...args: Args) => boolean; response: MockResponse<Result> }[] = [];

    /** Matching rules are tried in registration order before the fallback queue. */
    public when(predicate: (...args: Args) => boolean): MockResponse<Result> {
        const response = new MockResponse<Result>();
        this.rules.push({ predicate, response });
        return response;
    }

    public takeFor(...args: Args): (() => Result) | undefined {
        for (const rule of this.rules) {
            if (rule.predicate(...args)) {
                const outcome = rule.response.take();
                if (outcome) return outcome;
            }
        }
        return this.take();
    }

    public reset(): void {
        super.reset();
        this.rules.length = 0;
    }
}
