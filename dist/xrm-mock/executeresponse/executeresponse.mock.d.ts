/// <reference types="xrm" />
type ResponseBytes = Response extends {
    bytes(): infer T;
} ? T : Promise<Uint8Array>;
export declare class ExecuteResponseMock implements Xrm.ExecuteResponse {
    body: NonNullable<Xrm.ExecuteResponse["body"]>;
    headers: Headers;
    ok: boolean;
    redirected: boolean;
    status: number;
    statusText: string;
    type: ResponseType;
    url: string;
    trailer: Promise<Headers>;
    bodyUsed: boolean;
    private notImplementedError;
    constructor(components: IExecuteResponseComponents);
    arrayBuffer(): Promise<ArrayBuffer>;
    blob(): Promise<Blob>;
    bytes(): ResponseBytes;
    formData(): Promise<FormData>;
    json(): Promise<any>;
    text(): Promise<string>;
    clone(): Response;
}
export interface IExecuteResponseComponents {
    body?: ReadableStream<Uint8Array>;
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
