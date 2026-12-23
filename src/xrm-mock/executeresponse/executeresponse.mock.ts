// Response gained bytes() and a narrower Uint8Array in newer TypeScript DOM libraries.
type ResponseBytes = Response extends { bytes(): infer T } ? T : Promise<Uint8Array>;

export class ExecuteResponseMock implements Xrm.ExecuteResponse {
  public ok: boolean;
  public redirected: boolean;
  public status: number;
  public statusText: string;
  public type: ResponseType;
  public url: string;
  public trailer: Promise<Headers>;
  private response: Response;
  private used: boolean;

  constructor(components: IExecuteResponseComponents) {
    this.response = new Response(components.body, { headers: components.headers });
    this.status = components.status ?? 200;
    this.ok = components.ok ?? (this.status >= 200 && this.status < 300);
    this.redirected = components.redirected ?? false;
    this.statusText = components.statusText ?? "";
    this.type = components.type ?? "default";
    this.url = components.url ?? "";
    this.trailer = components.trailer ?? Promise.resolve(new Headers());
    this.used = components.bodyUsed ?? false;
  }

  public get headers(): Headers {
    return this.response.headers;
  }

  public set headers(headers: Headers) {
    const replacement = new Headers(headers);
    const names: string[] = [];
    this.response.headers.forEach((_, name) => names.push(name));
    names.forEach(name => this.response.headers.delete(name));
    replacement.forEach((value, name) => this.response.headers.set(name, value));
  }

  public get body(): NonNullable<Xrm.ExecuteResponse["body"]> {
    // Older Xrm DOM declarations omit null even though an absent Fetch body is null.
    return this.response.body as NonNullable<Xrm.ExecuteResponse["body"]>;
  }

  public set body(body: NonNullable<Xrm.ExecuteResponse["body"]>) {
    this.response = new Response(body, { headers: this.headers });
    this.used = false;
  }

  public get bodyUsed(): boolean {
    return this.used || this.response.bodyUsed;
  }

  public set bodyUsed(used: boolean) {
    this.used = used;
  }

  public arrayBuffer(): Promise<ArrayBuffer> {
    return this.read(response => response.arrayBuffer());
  }
  public blob(): Promise<Blob> {
    return this.read(response => response.blob());
  }
  public bytes(): ResponseBytes {
    // Node 22 and older DOM libraries expose arrayBuffer() without bytes().
    return this.arrayBuffer().then(buffer => new Uint8Array(buffer)) as ResponseBytes;
  }
  public formData(): Promise<FormData> {
    return this.read(response => response.formData());
  }
  public json(): Promise<any> {
    return this.read(response => response.json());
  }
  public text(): Promise<string> {
    return this.read(response => response.text());
  }
  public clone(): ExecuteResponseMock {
    if (this.bodyUsed) throw new TypeError("Response body has already been consumed");
    const copy = this.response.clone();
    return new ExecuteResponseMock({
      body: copy.body, headers: this.headers, ok: this.ok, redirected: this.redirected,
      status: this.status, statusText: this.statusText, type: this.type, url: this.url, trailer: this.trailer,
    });
  }

  private read<T>(reader: (response: Response) => Promise<T>): Promise<T> {
    if (this.bodyUsed) return Promise.reject(new TypeError("Response body has already been consumed"));
    return reader(this.response);
  }
}

export interface IExecuteResponseComponents {
  body?: BodyInit | null;
  headers?: Headers;
  ok?: boolean;
  redirected?: boolean;
  status?: number;
  statusText?: string;
  type?: ResponseType;
  url?: string;
  trailer?: Promise<Headers>;
  bodyUsed?: boolean;
}
