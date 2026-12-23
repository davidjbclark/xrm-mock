import { MockResponse } from "../async/mockresponse";
/** A fallback response with additional request-specific outcomes. */
export declare class UtilityResponse<Args extends unknown[], Result> extends MockResponse<Result> {
    private readonly rules;
    /** Matching rules are tried in registration order before the fallback queue. */
    when(predicate: (...args: Args) => boolean): MockResponse<Result>;
    takeFor(...args: Args): (() => Result) | undefined;
    reset(): void;
}
