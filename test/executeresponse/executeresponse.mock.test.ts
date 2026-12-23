import { ExecuteResponseMock } from "../../src/xrm-mock/executeresponse/executeresponse.mock";

describe("ExecuteResponse Mock", () => {
    let executeResponse: ExecuteResponseMock;

    beforeEach(() => {
        executeResponse = new ExecuteResponseMock({});
    });
    it("should exist", () => {
        expect(executeResponse).toBeDefined();
    });

    const withBody = (text: string, headers?: Headers) => new ExecuteResponseMock({
        body: new Response(text).body!, headers,
    });

    it("reads JSON once and keeps cloned bodies independent", async () => {
        const response = withBody('{"name":"Café"}');
        const copy = response.clone();
        expect(response.bodyUsed).toBe(false);
        expect(await response.json()).toEqual({ name: "Café" });
        expect(response.bodyUsed).toBe(true);
        expect(copy.bodyUsed).toBe(false);
        expect(await copy.text()).toBe('{"name":"Café"}');
        await expect(response.text()).rejects.toMatchObject({ name: "TypeError" });
        expect(() => response.clone()).toThrow(expect.objectContaining({ name: "TypeError" }));
    });

    it("rejects malformed JSON asynchronously and consumes its body", async () => {
        const response = withBody("not json");
        await expect(response.json()).rejects.toMatchObject({ name: "SyntaxError" });
        expect(response.bodyUsed).toBe(true);
        await expect(response.json()).rejects.toMatchObject({ name: "TypeError" });
    });

    it("distinguishes absent bodies from an empty stream", async () => {
        expect(executeResponse.body).toBeNull();
        expect(await executeResponse.text()).toBe("");
        expect(executeResponse.bodyUsed).toBe(false);
        await expect(executeResponse.json()).rejects.toMatchObject({ name: "SyntaxError" });
        expect(await executeResponse.clone().text()).toBe("");
        const empty = withBody("");
        expect(await empty.text()).toBe("");
        expect(empty.bodyUsed).toBe(true);
        await expect(empty.text()).rejects.toMatchObject({ name: "TypeError" });
    });

    it("shares consumption between streams and body readers", async () => {
        const response = withBody("stream");
        const reader = response.body.getReader();
        await expect(response.text()).rejects.toMatchObject({ name: "TypeError" });
        expect(() => response.clone()).toThrow(expect.objectContaining({ name: "TypeError" }));
        expect((await reader.read()).value).toEqual(new TextEncoder().encode("stream"));
        reader.releaseLock();
        expect(response.bodyUsed).toBe(true);
        await expect(response.text()).rejects.toMatchObject({ name: "TypeError" });
    });

    it("reads byte buffers, blobs and URL-encoded and multipart forms", async () => {
        const bytes = new TextEncoder().encode("Café");
        expect(new Uint8Array(await withBody("Café").arrayBuffer())).toEqual(bytes);
        expect(await withBody("Café").bytes()).toEqual(bytes);
        const blob = await withBody("Café", new Headers({ "content-type": "text/plain" })).blob();
        expect(blob.type).toBe("text/plain");
        expect(await blob.text()).toBe("Café");
        const urlEncoded = withBody("name=Caf%C3%A9&tag=a&tag=b", new Headers({
            "content-type": "application/x-www-form-urlencoded",
        }));
        const form = await urlEncoded.formData();
        expect(form.get("name")).toBe("Café");
        expect(form.getAll("tag")).toEqual(["a", "b"]);
        await expect(urlEncoded.text()).rejects.toMatchObject({ name: "TypeError" });
        const multipart = withBody("--test\r\nContent-Disposition: form-data; name=\"name\"\r\n\r\nAlex\r\n--test--\r\n",
            new Headers({ "content-type": "multipart/form-data; boundary=test" }));
        expect((await multipart.formData()).get("name")).toBe("Alex");
        await expect(withBody("unsupported").formData()).rejects.toMatchObject({ name: "TypeError" });
    });

    it("clones configured response metadata without sharing mutable headers", async () => {
        const headers = new Headers({ "content-type": "application/json", "x-test": "original" });
        const response = new ExecuteResponseMock({
            body: new Response("{}").body!, headers, ok: false, redirected: true,
            status: 404, statusText: "Missing", type: "cors", url: "/api/test",
        });
        const copy = response.clone();
        expect(copy).toMatchObject({
            ok: false, redirected: true, status: 404, statusText: "Missing", type: "cors", url: "/api/test",
        });
        copy.headers.set("x-test", "copy");
        expect(response.headers.get("x-test")).toBe("original");
        expect(await copy.json()).toEqual({});
        expect(await response.json()).toEqual({});
    });

    it("rejects readers and cloning on an explicitly consumed fixture", async () => {
        const response = new ExecuteResponseMock({ bodyUsed: true });
        await expect(response.text()).rejects.toMatchObject({ name: "TypeError" });
        expect(() => response.clone()).toThrow(expect.objectContaining({ name: "TypeError" }));
    });

    it("uses reassigned fixture headers and bodies without resetting native consumption", async () => {
        const response = new ExecuteResponseMock({ body: "name=Alex" });
        response.headers = new Headers({ "content-type": "application/x-www-form-urlencoded" });
        expect((await response.formData()).get("name")).toBe("Alex");
        response.bodyUsed = false;
        expect(response.bodyUsed).toBe(true);
        await expect(response.text()).rejects.toMatchObject({ name: "TypeError" });
        response.body = new Response("name=Sam").body!;
        response.headers.set("content-type", "application/x-www-form-urlencoded");
        expect(response.bodyUsed).toBe(false);
        expect((await response.formData()).get("name")).toBe("Sam");
    });
});
