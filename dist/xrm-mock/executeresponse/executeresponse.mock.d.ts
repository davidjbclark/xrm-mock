/// <reference types="xrm" />
type ResponseBytes = Response extends {
    bytes(): infer T;
} ? T : Promise<Uint8Array>;
export declare class ExecuteResponseMock implements Xrm.ExecuteResponse {
    ok: boolean;
    redirected: boolean;
    status: number;
    statusText: string;
    type: ResponseType;
    url: string;
    trailer: Promise<Headers>;
    private response;
    private used;
    constructor(components: IExecuteResponseComponents);
    get headers(): Headers;
    set headers(headers: Headers);
    get body(): NonNullable<Xrm.ExecuteResponse["body"]>;
    set body(body: NonNullable<Xrm.ExecuteResponse["body"]>);
    get bodyUsed(): boolean;
    set bodyUsed(used: boolean);
    arrayBuffer(): Promise<ArrayBuffer>;
    blob(): Promise<Blob>;
    bytes(): ResponseBytes;
    formData(): Promise<FormData>;
    json(): Promise<any>;
    text(): Promise<string>;
    clone(): ExecuteResponseMock;
    private read;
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
export {};
