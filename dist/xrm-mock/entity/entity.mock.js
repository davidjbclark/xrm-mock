"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntityMock = exports.entityData = void 0;
var xrm_mock_generator_1 = require("../../xrm-mock-generator");
var attribute_mock_1 = require("../attributes/attribute/attribute.mock");
var itemcollection_mock_1 = require("../collection/itemcollection/itemcollection.mock");
var eventcontext_mock_1 = require("../events/eventcontext/eventcontext.mock");
var postsaveeventarguments_mock_1 = require("../events/postsaveeventarguments.mock");
var postsaveeventcontext_mock_1 = require("../events/postsaveeventcontext.mock");
var saveeventargumentsasync_mock_1 = require("../events/saveeventargumentsasync.mock");
var saveeventcontextasync_mock_1 = require("../events/saveeventcontextasync.mock");
// A legacy save validates the owning form, even though entity.isValid() checks only table columns.
exports.entityData = new WeakMap();
function escapeXml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function lookupXml(name, item) {
    return "<".concat(name, " typename=\"").concat(escapeXml(item.entityType), "\">").concat(escapeXml(item.id), "</").concat(name, ">");
}
function attributeXml(attribute) {
    var _a;
    var name = attribute.getName();
    if (attribute.getAttributeType() === "lookup") {
        var lookup = attribute;
        var items = lookup.getValue();
        if (!(items === null || items === void 0 ? void 0 : items.length))
            return "<".concat(name, " />");
        if (items.length === 1 && !((_a = lookup.getIsPartyList) === null || _a === void 0 ? void 0 : _a.call(lookup)))
            return lookupXml(name, items[0]);
        var parties = items.map(function (item) { return "<activityparty>".concat(lookupXml("partyid", item), "</activityparty>"); });
        return "<".concat(name, ">").concat(parties.join(""), "</").concat(name, ">");
    }
    var value = attribute.getValue();
    if (value == null)
        return "<".concat(name, " />");
    var text = value instanceof Date ? value.toISOString() : String(value);
    return "<".concat(name, ">").concat(escapeXml(text), "</").concat(name, ">");
}
function withSaveTimeout(handler) {
    return new Promise(function (resolve, reject) {
        var timer = setTimeout(function () { return reject(new Error("OnSave handler timed out after 10 seconds")); }, 10000);
        Promise.resolve(handler).then(resolve, reject).finally(function () { return clearTimeout(timer); });
    });
}
var EntityMock = /** @class */ (function () {
    function EntityMock(components) {
        var _a;
        components = components !== null && components !== void 0 ? components : {};
        this.id = components.id || "{deadbeef-dead-beef-dead-beefdeadbeaf}";
        this.entityName = components.entityName || "contact";
        this.primaryValue = components.primaryValue || "Default Contact";
        this.attributes = (_a = components.attributes) !== null && _a !== void 0 ? _a : new itemcollection_mock_1.ItemCollectionMock();
        this.postSaveEventHandlers = [];
        this.saveEventHandlers = [];
    }
    EntityMock.prototype.addOnPostSave = function (handler) {
        this.postSaveEventHandlers.push(handler);
    };
    EntityMock.prototype.addOnSave = function (handler) {
        this.saveEventHandlers.push(handler);
    };
    EntityMock.prototype.getEntityName = function () {
        return this.entityName;
    };
    EntityMock.prototype.getDataXml = function () {
        var fields = this.attributes.get(attribute_mock_1.shouldSubmit);
        return "<".concat(this.entityName, ">").concat(fields.map(attributeXml).join(""), "</").concat(this.entityName, ">");
    };
    EntityMock.prototype.getEntityReference = function () {
        return {
            entityType: this.entityName,
            id: this.id,
            name: this.primaryValue,
        };
    };
    EntityMock.prototype.getId = function () {
        return this.id;
    };
    EntityMock.prototype.getIsDirty = function () {
        var isDirty = false;
        if (this.attributes) {
            for (var i = 0; i < this.attributes.getLength(); i++) {
                var attr = this.attributes.get(i);
                if (attr.getIsDirty()) {
                    isDirty = true;
                    break;
                }
            }
        }
        return isDirty;
    };
    EntityMock.prototype.getPrimaryAttributeValue = function () {
        return this.primaryValue;
    };
    EntityMock.prototype.isValid = function () {
        return this.attributes.get().every(attribute_mock_1.isAttributeValid);
    };
    EntityMock.prototype.removeOnPostSave = function (handler) {
        var index = this.postSaveEventHandlers.indexOf(handler);
        if (index >= 0)
            this.postSaveEventHandlers.splice(index, 1);
    };
    EntityMock.prototype.removeOnSave = function (handler) {
        var index = this.saveEventHandlers.indexOf(handler);
        if (index >= 0)
            this.saveEventHandlers.splice(index, 1);
    };
    EntityMock.prototype.save = function (saveMode) {
        var _a;
        var context = this.getSaveContext(saveMode);
        for (var _i = 0, _b = this.saveEventHandlers; _i < _b.length; _i++) {
            var handler = _b[_i];
            context.setDepth(this.saveEventHandlers.indexOf(handler));
            handler(context);
        }
        var data = (_a = exports.entityData.get(this)) !== null && _a !== void 0 ? _a : this;
        if (context.getEventArgs().isDefaultPrevented() || !data.isValid()) {
            return;
        }
        this.attributes.forEach(attribute_mock_1.saveAttribute);
        this.firePostSave(context, true);
    };
    /** The modern data.save path waits for handlers before attempting the server operation. */
    EntityMock.prototype.saveAsync = function (mode, event, commit, validate) {
        return __awaiter(this, void 0, void 0, function () {
            var cancelled, failure, pending, handlers;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        cancelled = false;
                        pending = [];
                        handlers = this.saveEventHandlers.slice();
                        handlers.forEach(function (handler, depth) {
                            var args = new saveeventargumentsasync_mock_1.SaveEventArgumentsAsyncMock(mode);
                            if (cancelled)
                                args.preventDefault();
                            var context = new saveeventcontextasync_mock_1.SaveEventContextAsyncMock(__assign(__assign({}, event), { depth: depth, eventSource: _this, eventArgs: args }));
                            var onError = function (reason) {
                                if (args.preventOnError && !failure)
                                    failure = { reason: reason };
                            };
                            try {
                                var result = handler(context);
                                if (result && typeof result.then === "function") {
                                    var promise = args.asyncTimeoutDisabled || context.asyncTimeoutDisabled
                                        ? Promise.resolve(result) : withSaveTimeout(result);
                                    pending.push(promise.catch(onError));
                                }
                            }
                            catch (error) {
                                onError(error);
                            }
                            // preventDefault must be called synchronously. Later handlers still run.
                            cancelled = args.isDefaultPrevented();
                        });
                        return [4 /*yield*/, Promise.all(pending)];
                    case 1:
                        _a.sent();
                        if (failure)
                            throw failure.reason;
                        if (cancelled)
                            throw new Error("Save prevented by an OnSave handler");
                        validate === null || validate === void 0 ? void 0 : validate();
                        try {
                            commit();
                        }
                        catch (error) {
                            this.firePostSave(event, false, error);
                            throw error;
                        }
                        this.firePostSave(event, true);
                        return [2 /*return*/];
                }
            });
        });
    };
    EntityMock.prototype.getSaveContext = function (saveMode) {
        var _a, _b, _c;
        var eventContext = (_c = (_b = (_a = exports.entityData.get(this)) === null || _a === void 0 ? void 0 : _a.eventContext) !== null && _b !== void 0 ? _b : xrm_mock_generator_1.XrmMockGenerator.getEventContext()) !== null && _c !== void 0 ? _c : new eventcontext_mock_1.EventContextMock({});
        var mode;
        switch (saveMode) {
            case "saveandclose":
                mode = 2 /* XrmEnum.SaveMode.SaveAndClose */;
                break;
            case "saveandnew":
                mode = 59 /* XrmEnum.SaveMode.SaveAndNew */;
                break;
            default:
                mode = typeof saveMode === "number"
                    ? saveMode
                    : 1 /* XrmEnum.SaveMode.Save */;
                break;
        }
        return new saveeventcontextasync_mock_1.SaveEventContextAsyncMock({
            context: eventContext.context,
            depth: 0,
            saveMode: mode,
            eventSource: eventContext.eventSource,
            formContext: eventContext.formContext,
            sharedVariables: eventContext.sharedVariables
        });
    };
    EntityMock.prototype.firePostSave = function (event, success, error) {
        if (!this.postSaveEventHandlers.length)
            return;
        var context = new postsaveeventcontext_mock_1.PostSaveEventContextMock(__assign(__assign({}, event), { eventSource: this, eventArgs: new postsaveeventarguments_mock_1.PostSaveEventArgumentsMock({
                entityReference: success ? this.getEntityReference() : undefined,
                isSaveSuccess: success,
                saveErrorInfo: error,
            }) }));
        this.postSaveEventHandlers.slice().forEach(function (handler, depth) {
            context.setDepth(depth);
            handler(context);
        });
    };
    return EntityMock;
}());
exports.EntityMock = EntityMock;
//# sourceMappingURL=entity.mock.js.map