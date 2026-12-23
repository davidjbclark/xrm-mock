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
exports.FormContextMock = void 0;
exports.defaultForm = defaultForm;
exports.captureForm = captureForm;
exports.createEvent = createEvent;
var handlertimeout_1 = require("../async/handlertimeout");
var itemcollection_mock_1 = require("../collection/itemcollection/itemcollection.mock");
var eventcontext_mock_1 = require("../events/eventcontext/eventcontext.mock");
var eventcontextwitheventargs_mock_1 = require("../events/eventcontextwitheventargs.mock");
var sourceForms = new WeakMap();
// Only generators retained before initialisation and directly constructed mocks need the default.
function defaultForm() {
    var _a, _b, _c;
    return typeof Xrm === "undefined" ? undefined : (_c = (_b = (_a = Xrm.Page) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.eventContext) === null || _c === void 0 ? void 0 : _c.formContext;
}
function captureForm(source) {
    var form = defaultForm();
    if (form)
        sourceForms.set(source, form);
}
// Handlers within one dispatch share a map. Writes never reach the form's event context.
function createEvent(source, owner) {
    var _a, _b;
    var formContext = owner ? owner.formContext : sourceForms.get(source);
    var parent = owner !== null && owner !== void 0 ? owner : (_a = formContext === null || formContext === void 0 ? void 0 : formContext.data) === null || _a === void 0 ? void 0 : _a.eventContext;
    return {
        context: parent === null || parent === void 0 ? void 0 : parent.context,
        depth: ((_b = parent === null || parent === void 0 ? void 0 : parent.depth) !== null && _b !== void 0 ? _b : 0) + 1,
        // @types/xrm omits process managers and tabs from getEventSource().
        eventSource: source,
        formContext: formContext,
        sharedVariables: __assign({}, parent === null || parent === void 0 ? void 0 : parent.sharedVariables),
    };
}
var FormContextMock = /** @class */ (function () {
    function FormContextMock(data, ui) {
        var _this = this;
        this.data = data;
        this.ui = ui;
        var event = data.eventContext;
        if (event instanceof eventcontext_mock_1.EventContextMock && !event.formContext)
            event.formContext = this;
        var bind = function (source) { return sourceForms.set(source, _this); };
        var bindAttribute = function (attribute) {
            bind(attribute);
            (0, itemcollection_mock_1.bindItems)(attribute.controls, bind);
        };
        bind(data.entity);
        if (data.process && !sourceForms.has(data.process))
            bind(data.process);
        (0, itemcollection_mock_1.bindItems)(data.entity.attributes, bindAttribute);
        (0, itemcollection_mock_1.bindItems)(data.attributes, bindAttribute);
        (0, itemcollection_mock_1.bindItems)(ui.controls, bind);
        (0, itemcollection_mock_1.bindItems)(ui.tabs, bind);
    }
    /** Run the initial load of a seeded form, including data OnLoad and Loaded. */
    FormContextMock.prototype.fireOnLoad = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.runLoadHandlers("OnLoad")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, this.data.fireInitialLoad(this)];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, this.runLoadHandlers("Loaded")];
                    case 3:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    FormContextMock.prototype.runLoadHandlers = function (phase) {
        return __awaiter(this, void 0, void 0, function () {
            var ui, parent, sharedVariables, handlers, _loop_1, this_1, depth;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        ui = this.ui;
                        parent = this.data.eventContext;
                        sharedVariables = __assign({}, parent.sharedVariables);
                        handlers = (phase === "OnLoad" ? ui.onLoadHandlers : ui.loadedHandlers).slice();
                        _loop_1 = function (depth) {
                            var timeoutDisabled, event_1, handler, result;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        timeoutDisabled = false;
                                        event_1 = new eventcontextwitheventargs_mock_1.EventContextWithEventArgsMock({
                                            context: parent.context,
                                            formContext: this_1,
                                            // The Client API uses the UI as the source, but @types/xrm omits it.
                                            eventSource: ui,
                                            depth: depth,
                                            sharedVariables: sharedVariables,
                                            eventArgs: {
                                                getDataLoadState: function () { return 1 /* XrmEnum.FormDataLoadState.InitialLoad */; },
                                                disableAsyncTimeout: function () { timeoutDisabled = true; },
                                            },
                                        });
                                        handler = handlers[depth];
                                        result = handler(event_1);
                                        if (!(result && typeof result.then === "function")) return [3 /*break*/, 2];
                                        return [4 /*yield*/, (phase === "OnLoad" && !timeoutDisabled ? (0, handlertimeout_1.withHandlerTimeout)(phase, result) : result)];
                                    case 1:
                                        _b.sent();
                                        _b.label = 2;
                                    case 2: return [2 /*return*/];
                                }
                            });
                        };
                        this_1 = this;
                        depth = 0;
                        _a.label = 1;
                    case 1:
                        if (!(depth < handlers.length)) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_1(depth)];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3:
                        depth++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    FormContextMock.prototype.getAttribute = function (param) {
        if (!arguments.length) {
            return this.data.entity.attributes.get();
        }
        else if (param && typeof param === "string") {
            return this.data.entity.attributes.get(param);
        }
        else if (typeof param === "number") {
            return this.data.entity.attributes.get(param);
        }
        else if (typeof param === "function") {
            return this.data.entity.attributes.get(param);
        }
        throw new Error("Collection.Get called with unknown parameter type: ".concat(typeof param));
    };
    FormContextMock.prototype.getControl = function (param) {
        if (!arguments.length || param === undefined || param === null) {
            return this.ui.controls.get();
        }
        else if (typeof param === "string") {
            return this.ui.controls.get(param);
        }
        else if (typeof param === "number") {
            return this.ui.controls.get(param);
        }
        else if (typeof param === "function") {
            return this.ui.controls.get(param);
        }
        throw new Error("Collection.Get called with unknown parameter type: ".concat(typeof param));
    };
    return FormContextMock;
}());
exports.FormContextMock = FormContextMock;
//# sourceMappingURL=formcontext.mock.js.map