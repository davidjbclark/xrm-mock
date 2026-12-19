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
exports.DataMock = void 0;
var mockresponse_1 = require("../async/mockresponse");
var xrmpromise_mock_1 = require("../async/xrmpromise/xrmpromise.mock");
var attribute_mock_1 = require("../attributes/attribute/attribute.mock");
var itemcollection_mock_1 = require("../collection/itemcollection/itemcollection.mock");
var entity_mock_1 = require("../entity/entity.mock");
var eventcontext_mock_1 = require("../events/eventcontext/eventcontext.mock");
var eventcontextwitheventargs_mock_1 = require("../events/eventcontextwitheventargs.mock");
var processmanager_mock_1 = require("../processflow/processmanager/processmanager.mock");
var DataMock = /** @class */ (function () {
    function DataMock(entity, process) {
        this.eventContext = new eventcontext_mock_1.EventContextMock({});
        this.saveCalls = [];
        this.refreshCalls = [];
        this.responses = {
            save: new mockresponse_1.MockResponse(),
            refresh: new mockresponse_1.MockResponse(),
        };
        this.attributes = new itemcollection_mock_1.ItemCollectionMock();
        this.entity = entity;
        if (entity instanceof entity_mock_1.EntityMock)
            entity_mock_1.entityData.set(entity, this);
        this.process = process !== null && process !== void 0 ? process : new processmanager_mock_1.ProcessManagerMock([]);
        this.loadEventHandlers = [];
    }
    DataMock.prototype.refresh = function (save) {
        this.refreshCalls.push(save);
        return new xrmpromise_mock_1.XrmPromiseMock(this.performRefresh(save));
    };
    DataMock.prototype.performRefresh = function (save) {
        return __awaiter(this, void 0, void 0, function () {
            var values, changed, refresh;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!(save && this.getIsDirty())) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.performSave(undefined, false)];
                    case 1:
                        _b.sent();
                        return [3 /*break*/, 4];
                    case 2: return [4 /*yield*/, Promise.resolve()];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4:
                        values = ((_a = this.responses.refresh.take()) === null || _a === void 0 ? void 0 : _a()) || undefined;
                        changed = [];
                        refresh = function (attribute) {
                            if ((0, attribute_mock_1.refreshAttribute)(attribute, values))
                                changed.push(attribute);
                        };
                        this.entity.attributes.forEach(refresh);
                        this.attributes.forEach(refresh);
                        // Handlers see the full response and can edit other fields without losing their changes.
                        changed.forEach(function (attribute) { return attribute.fireOnChange(); });
                        this.fireOnLoad(3 /* XrmEnum.FormDataLoadState.Refresh */);
                        return [2 /*return*/, undefined];
                }
            });
        });
    };
    DataMock.prototype.save = function (saveOptions) {
        return new xrmpromise_mock_1.XrmPromiseMock(this.performSave(saveOptions, true));
    };
    DataMock.prototype.performSave = function (options, notifyLoad) {
        return __awaiter(this, void 0, void 0, function () {
            var validate, commit;
            var _this = this;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        this.saveCalls.push(options);
                        validate = function () {
                            var _a;
                            if (_this.isValid())
                                return;
                            var message = (_a = (0, attribute_mock_1.getValidationMessage)(_this.entity.attributes)) !== null && _a !== void 0 ? _a : (0, attribute_mock_1.getValidationMessage)(_this.attributes);
                            throw new Error(message ? "Cannot save invalid form data. ".concat(message) : "Cannot save invalid form data");
                        };
                        commit = function () {
                            var _a;
                            (_a = _this.responses.save.take()) === null || _a === void 0 ? void 0 : _a();
                            _this.entity.attributes.forEach(attribute_mock_1.saveAttribute);
                            _this.attributes.forEach(attribute_mock_1.saveAttribute);
                        };
                        if (!(this.entity instanceof entity_mock_1.EntityMock)) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.entity.saveAsync((_a = options === null || options === void 0 ? void 0 : options.saveMode) !== null && _a !== void 0 ? _a : 1 /* XrmEnum.SaveMode.Save */, this.createEvent(), commit, validate)];
                    case 1:
                        _b.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        validate();
                        this.entity.save();
                        commit();
                        _b.label = 3;
                    case 3:
                        if (notifyLoad)
                            this.fireOnLoad(2 /* XrmEnum.FormDataLoadState.Save */);
                        return [2 /*return*/, undefined];
                }
            });
        });
    };
    DataMock.prototype.createEvent = function () {
        return new eventcontext_mock_1.EventContextMock(__assign(__assign({}, this.eventContext), { sharedVariables: __assign({}, this.eventContext.sharedVariables) }));
    };
    DataMock.prototype.fireInitialLoad = function () {
        return __awaiter(this, arguments, void 0, function (formContext) {
            var event;
            var _this = this;
            if (formContext === void 0) { formContext = this.eventContext.formContext; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event = this.createEvent();
                        event.formContext = formContext;
                        // Capture synchronous throws as rejections so earlier promises still reach Promise.all.
                        return [4 /*yield*/, Promise.all(this.loadEventHandlers.slice().map(function (handler, depth) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                return [2 /*return*/, handler(this.createLoadEvent(event, depth, 1 /* XrmEnum.FormDataLoadState.InitialLoad */))];
                            }); }); }))];
                    case 1:
                        // Capture synchronous throws as rejections so earlier promises still reach Promise.all.
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    DataMock.prototype.fireOnLoad = function (state) {
        var _this = this;
        var event = this.createEvent();
        this.loadEventHandlers.slice().forEach(function (handler, depth) { return handler(_this.createLoadEvent(event, depth, state)); });
    };
    DataMock.prototype.createLoadEvent = function (event, depth, state) {
        return new eventcontextwitheventargs_mock_1.EventContextWithEventArgsMock(__assign(__assign({}, event), { depth: depth, eventSource: this.entity, eventArgs: { getDataLoadState: function () { return state; } } }));
    };
    DataMock.prototype.isValid = function () {
        return this.entity.isValid() && this.attributes.get().every(attribute_mock_1.isAttributeValid);
    };
    DataMock.prototype.getIsDirty = function () {
        return this.entity.getIsDirty() || this.attributes.get().some(function (attribute) { return attribute.getIsDirty(); });
    };
    DataMock.prototype.addOnLoad = function (handler) {
        this.loadEventHandlers.push(handler);
    };
    DataMock.prototype.removeOnLoad = function (handler) {
        var index = this.loadEventHandlers.indexOf(handler);
        if (index >= 0)
            this.loadEventHandlers.splice(index, 1);
    };
    return DataMock;
}());
exports.DataMock = DataMock;
//# sourceMappingURL=data.mock.js.map