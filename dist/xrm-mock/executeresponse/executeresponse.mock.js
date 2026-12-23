"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExecuteResponseMock = void 0;
var ExecuteResponseMock = /** @class */ (function () {
    function ExecuteResponseMock(components) {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        this.response = new Response(components.body, { headers: components.headers });
        this.status = (_a = components.status) !== null && _a !== void 0 ? _a : 200;
        this.ok = (_b = components.ok) !== null && _b !== void 0 ? _b : (this.status >= 200 && this.status < 300);
        this.redirected = (_c = components.redirected) !== null && _c !== void 0 ? _c : false;
        this.statusText = (_d = components.statusText) !== null && _d !== void 0 ? _d : "";
        this.type = (_e = components.type) !== null && _e !== void 0 ? _e : "default";
        this.url = (_f = components.url) !== null && _f !== void 0 ? _f : "";
        this.trailer = (_g = components.trailer) !== null && _g !== void 0 ? _g : Promise.resolve(new Headers());
        this.used = (_h = components.bodyUsed) !== null && _h !== void 0 ? _h : false;
    }
    Object.defineProperty(ExecuteResponseMock.prototype, "headers", {
        get: function () {
            return this.response.headers;
        },
        set: function (headers) {
            var _this = this;
            var replacement = new Headers(headers);
            var names = [];
            this.response.headers.forEach(function (_, name) { return names.push(name); });
            names.forEach(function (name) { return _this.response.headers.delete(name); });
            replacement.forEach(function (value, name) { return _this.response.headers.set(name, value); });
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ExecuteResponseMock.prototype, "body", {
        get: function () {
            // Older Xrm DOM declarations omit null even though an absent Fetch body is null.
            return this.response.body;
        },
        set: function (body) {
            this.response = new Response(body, { headers: this.headers });
            this.used = false;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ExecuteResponseMock.prototype, "bodyUsed", {
        get: function () {
            return this.used || this.response.bodyUsed;
        },
        set: function (used) {
            this.used = used;
        },
        enumerable: false,
        configurable: true
    });
    ExecuteResponseMock.prototype.arrayBuffer = function () {
        return this.read(function (response) { return response.arrayBuffer(); });
    };
    ExecuteResponseMock.prototype.blob = function () {
        return this.read(function (response) { return response.blob(); });
    };
    ExecuteResponseMock.prototype.bytes = function () {
        // Node 22 and older DOM libraries expose arrayBuffer() without bytes().
        return this.arrayBuffer().then(function (buffer) { return new Uint8Array(buffer); });
    };
    ExecuteResponseMock.prototype.formData = function () {
        return this.read(function (response) { return response.formData(); });
    };
    ExecuteResponseMock.prototype.json = function () {
        return this.read(function (response) { return response.json(); });
    };
    ExecuteResponseMock.prototype.text = function () {
        return this.read(function (response) { return response.text(); });
    };
    ExecuteResponseMock.prototype.clone = function () {
        if (this.bodyUsed)
            throw new TypeError("Response body has already been consumed");
        var copy = this.response.clone();
        return new ExecuteResponseMock({
            body: copy.body, headers: this.headers, ok: this.ok, redirected: this.redirected,
            status: this.status, statusText: this.statusText, type: this.type, url: this.url, trailer: this.trailer,
        });
    };
    ExecuteResponseMock.prototype.read = function (reader) {
        if (this.bodyUsed)
            return Promise.reject(new TypeError("Response body has already been consumed"));
        return reader(this.response);
    };
    return ExecuteResponseMock;
}());
exports.ExecuteResponseMock = ExecuteResponseMock;
//# sourceMappingURL=executeresponse.mock.js.map