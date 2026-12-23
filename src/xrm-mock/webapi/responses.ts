import { MockResponse } from "../async/mockresponse";
import { XrmPromiseMock } from "../async/xrmpromise/xrmpromise.mock";

interface Results {
  createRecord: Xrm.CreateResponse;
  deleteRecord: string | Xrm.LookupValue;
  retrieveRecord: Record<string, any>;
  retrieveMultipleRecords: { entities: any[]; nextLink?: string; fetchXmlPagingCookie?: string };
  updateRecord: Xrm.UpdateResponse;
  execute: Partial<Xrm.ExecuteResponse>;
  executeMultiple: Partial<Xrm.ExecuteResponse>[];
}

type Method = keyof Results;
type Args<K extends Method> = Parameters<Xrm.WebApiOnline[K]>;
export type WebApiCall = { [K in Method]: { method: K; args: Args<K> } }[Method];

interface Rule {
  method: Method;
  args: unknown[];
  response: MockResponse<any>;
}

// Compare JSON payloads without relying on property order. Custom requests can match by identity.
function matches(expected: any, actual: any, parents = new Set<object>()): boolean {
  if (expected === actual) return true;
  if (!expected || !actual || typeof expected !== "object" || typeof actual !== "object") return false;
  if (parents.has(expected) || Object.getPrototypeOf(expected) !== Object.getPrototypeOf(actual)) return false;
  if (Array.isArray(expected) ? expected.length !== actual.length : Object.getPrototypeOf(expected) !== Object.prototype) {
    return false;
  }
  const keys = Object.keys(expected);
  parents.add(expected);
  const equal = keys.length === Object.keys(actual).length && keys.every(key =>
    Object.prototype.hasOwnProperty.call(actual, key) && matches(expected[key], actual[key], parents));
  parents.delete(expected);
  return equal;
}

export class WebApiResponses {
  public readonly calls: WebApiCall[] = [];
  private readonly rules: Rule[] = [];

  public readonly createRecord = this.forMethod("createRecord");
  public readonly deleteRecord = this.forMethod("deleteRecord");
  public readonly retrieveRecord = this.forMethod("retrieveRecord");
  public readonly retrieveMultipleRecords = this.forMethod("retrieveMultipleRecords");
  public readonly updateRecord = this.forMethod("updateRecord");
  public readonly execute = this.forMethod("execute");
  public readonly executeMultiple = this.forMethod("executeMultiple");

  public reset(): void {
    this.calls.length = 0;
    this.rules.length = 0;
  }

  public invoke<K extends Method>(method: K, ...args: Args<K>): ReturnType<Xrm.WebApiOnline[K]> {
    // The online/offline wrappers forward omitted optional arguments as undefined.
    while (args.length && args[args.length - 1] === undefined) args.pop();
    this.calls.push({ method, args } as WebApiCall);
    for (const rule of this.rules) {
      if (rule.method !== method || !rule.args.every((arg, i) => matches(arg, args[i]))) continue;
      const outcome = rule.response.take();
      if (outcome) {
        return new XrmPromiseMock(new Promise(resolve => resolve(outcome()))) as ReturnType<Xrm.WebApiOnline[K]>;
      }
    }
    throw new Error("WebApi methods not implemented. Consider faking API calls using a tool such as Sinon.JS");
  }

  private forMethod<K extends Method>(method: K) {
    return (...args: Partial<Args<K>>): MockResponse<Results[K]> => {
      const existing = this.rules.find(rule => rule.method === method && matches(rule.args, args));
      if (existing) return existing.response;

      const response = new MockResponse<Results[K]>();
      this.rules.push({ method, args, response });
      this.rules.sort((a, b) => b.args.length - a.args.length);
      return response;
    };
  }
}
