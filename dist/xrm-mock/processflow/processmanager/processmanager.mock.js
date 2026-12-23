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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessManagerMock = void 0;
var array_helper_1 = require("../../../xrm-mock-generator/helpers/array.helper");
var eventcontext_mock_1 = require("../../events/eventcontext/eventcontext.mock");
var eventcontextwitheventargs_mock_1 = require("../../events/eventcontextwitheventargs.mock");
var stagechangeeventarguments_mock_1 = require("../../events/stagechangeeventarguments/stagechangeeventarguments.mock");
var stagechangeeventcontext_mock_1 = require("../../events/stagechangeeventcontext/stagechangeeventcontext.mock");
var stageselectedeventarguments_mock_1 = require("../../events/stageselectedeventarguments/stageselectedeventarguments.mock");
var stageselectedeventcontext_mock_1 = require("../../events/stageselectedeventcontext/stageselectedeventcontext.mock");
var formcontext_mock_1 = require("../../formcontext/formcontext.mock");
var process_mock_1 = require("../process/process.mock");
var stage_mock_1 = require("../stage/stage.mock");
var ProcessManagerMock = /** @class */ (function () {
    function ProcessManagerMock(enabledProcesses) {
        this.preStatusChangeHandlers = [];
        this.statusChangeHandlers = [];
        this.preStageChangeHandlers = [];
        this.stageChangeHandlers = [];
        this.stageSelectedHandlers = [];
        this.enabledProcesses = enabledProcesses;
    }
    ProcessManagerMock.prototype.addOnPreProcessStatusChange = function (handler) {
        this.preStatusChangeHandlers.unshift(handler);
    };
    ProcessManagerMock.prototype.addOnPreStageChange = function (handler) {
        this.preStageChangeHandlers.unshift(handler);
    };
    ProcessManagerMock.prototype.removeOnPreProcessStatusChange = function (handler) {
        (0, array_helper_1.removeHandler)(this.preStatusChangeHandlers, handler);
    };
    ProcessManagerMock.prototype.removeOnPreStageChange = function (handler) {
        (0, array_helper_1.removeHandler)(this.preStageChangeHandlers, handler);
    };
    ProcessManagerMock.prototype.getActiveProcess = function () {
        return this.enabledProcesses.filter(function (p) {
            return p.isRendered();
        })[0] || undefined;
    };
    ProcessManagerMock.prototype.setActiveProcess = function (processId, callbackFunction) {
        var activeProcess = this.getActiveProcess();
        if (activeProcess) {
            var newProcess = this.enabledProcesses.filter(function (p) {
                return p.getId() === processId;
            })[0] || undefined;
            if (newProcess && newProcess !== activeProcess) {
                activeProcess.isRendered = function () { return false; };
                newProcess.isRendered = function () { return true; };
                this.selectedStage = undefined;
            }
        }
    };
    ProcessManagerMock.prototype.setActiveProcessInstance = function (processInstanceId, callbackFunction) {
        throw new Error("set active process instance not implemented.");
    };
    ProcessManagerMock.prototype.getProcessInstances = function (callbackFunction) {
        throw new Error("get process instances not implemented.");
    };
    ProcessManagerMock.prototype.addOnProcessStatusChange = function (handler) {
        this.statusChangeHandlers.push(handler);
    };
    ProcessManagerMock.prototype.removeOnProcessStatusChange = function (handler) {
        (0, array_helper_1.removeHandler)(this.statusChangeHandlers, handler);
    };
    ProcessManagerMock.prototype.getInstanceId = function () {
        var activeProcess = this.getActiveProcess();
        var instanceId = activeProcess.getId() || "";
        return instanceId;
    };
    ProcessManagerMock.prototype.getInstanceName = function () {
        var activeProcess = this.getActiveProcess();
        var instanceName = activeProcess.getName();
        return instanceName;
    };
    ProcessManagerMock.prototype.getStatus = function () {
        var _a;
        return (_a = this.getActiveProcess()) === null || _a === void 0 ? void 0 : _a.getStatus();
    };
    ProcessManagerMock.prototype.setStatus = function (status, callbackFunction) {
        var process = this.getActiveProcess();
        // The documented failure result is missing from ProcessSetStatusDelegate.
        var invalid = "invalid";
        if (!(process instanceof process_mock_1.ProcessMock) || !["active", "aborted", "finished"].includes(status)) {
            callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction(invalid);
            return;
        }
        if (process.getStatus() !== status) {
            if (!this.fireStatusChange(this.preStatusChangeHandlers, status)) {
                callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction(invalid);
                return;
            }
            process.status = status;
            this.fireStatusChange(this.statusChangeHandlers, status);
        }
        callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction(status);
    };
    ProcessManagerMock.prototype.getActiveStage = function () {
        var _a, _b;
        return (_b = (_a = this.getActiveProcess()) === null || _a === void 0 ? void 0 : _a.getStages()) === null || _b === void 0 ? void 0 : _b.get().find(function (stage) { return stage.getStatus() === "active"; });
    };
    ProcessManagerMock.prototype.setActiveStage = function (stageId, callbackFunction) {
        this.changeStage(stageId, callbackFunction);
    };
    ProcessManagerMock.prototype.getActivePath = function () {
        throw new Error("get active path not implemented");
    };
    ProcessManagerMock.prototype.getEnabledProcesses = function (callbackFunction) {
        callbackFunction(this.enabledProcesses);
    };
    ProcessManagerMock.prototype.getSelectedStage = function () {
        var _a;
        return (_a = this.selectedStage) !== null && _a !== void 0 ? _a : this.getActiveStage();
    };
    /** Simulate selecting a stage in the process control without activating it. */
    ProcessManagerMock.prototype.selectStage = function (stageId) {
        var _a, _b;
        var stage = (_b = (_a = this.getActiveProcess()) === null || _a === void 0 ? void 0 : _a.getStages()) === null || _b === void 0 ? void 0 : _b.get().find(function (item) { return item.getId() === stageId; });
        if (!stage)
            return;
        this.selectedStage = stage;
        var args = new stageselectedeventarguments_mock_1.StageSelectedEventArgumentsMock(stage);
        this.dispatch(this.stageSelectedHandlers, function (event) { return new stageselectedeventcontext_mock_1.StageSelectedEventContextMock(new eventcontext_mock_1.EventContextMock(event), args); });
    };
    ProcessManagerMock.prototype.addOnStageChange = function (handler) {
        this.stageChangeHandlers.push(handler);
    };
    ProcessManagerMock.prototype.addOnStageSelected = function (handler) {
        this.stageSelectedHandlers.push(handler);
    };
    ProcessManagerMock.prototype.removeOnStageChange = function (handler) {
        (0, array_helper_1.removeHandler)(this.stageChangeHandlers, handler);
    };
    ProcessManagerMock.prototype.removeOnStageSelected = function (handler) {
        (0, array_helper_1.removeHandler)(this.stageSelectedHandlers, handler);
    };
    ProcessManagerMock.prototype.moveNext = function (callbackFunction) {
        this.changeStage(1, callbackFunction);
    };
    ProcessManagerMock.prototype.movePrevious = function (callbackFunction) {
        this.changeStage(-1, callbackFunction);
    };
    ProcessManagerMock.prototype.changeStage = function (target, callbackFunction) {
        var _a, _b, _c;
        var stages = (_c = (_b = (_a = this.getActiveProcess()) === null || _a === void 0 ? void 0 : _a.getStages()) === null || _b === void 0 ? void 0 : _b.get()) !== null && _c !== void 0 ? _c : [];
        var index = stages.findIndex(function (stage) { return stage.getStatus() === "active"; });
        var current = stages[index];
        if ((index < 0 && typeof target === "number") || (this.selectedStage && current !== this.selectedStage)) {
            callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction("invalid");
            return;
        }
        var next = typeof target === "string" ? stages.findIndex(function (stage) { return stage.getId() === target; }) : index + target;
        var destination = stages[next];
        if (!destination && typeof target === "number") {
            callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction(target === 1 ? "end" : "beginning");
            return;
        }
        if (!(destination instanceof stage_mock_1.StageMock) || (current && !(current instanceof stage_mock_1.StageMock))) {
            callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction("invalid");
            return;
        }
        if (current === destination) {
            callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction("success");
            return;
        }
        var direction = next > index ? "Next" : "Previous";
        var before = new stagechangeeventarguments_mock_1.StageChangeEventArgumentsMock(destination, direction);
        this.dispatch(this.preStageChangeHandlers, function (event) { return new stagechangeeventcontext_mock_1.StageChangeEventContextMock(new eventcontext_mock_1.EventContextMock(event), before); });
        if (before.isDefaultPrevented()) {
            callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction("preventDefault");
            return;
        }
        if (current instanceof stage_mock_1.StageMock)
            current._setStatus("inactive");
        destination._setStatus("active");
        this.selectedStage = destination;
        var after = new stagechangeeventarguments_mock_1.StageChangeEventArgumentsMock(destination, direction);
        this.dispatch(this.stageChangeHandlers, function (event) { return new stagechangeeventcontext_mock_1.StageChangeEventContextMock(new eventcontext_mock_1.EventContextMock(event), after); });
        callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction("success");
    };
    ProcessManagerMock.prototype.fireStatusChange = function (handlers, status) {
        var stage = this.getActiveStage();
        var prevented = false;
        var eventArgs = {
            getStage: function () { return stage; },
            getStatus: function () { return status; },
            preventDefault: function () { prevented = true; },
        };
        this.dispatch(handlers, function (event) { return new eventcontextwitheventargs_mock_1.EventContextWithEventArgsMock(__assign(__assign({}, event), { eventArgs: eventArgs })); });
        return !prevented;
    };
    ProcessManagerMock.prototype.dispatch = function (handlers, createContext) {
        var event = (0, formcontext_mock_1.createEvent)(this);
        handlers.slice().forEach(function (handler, depth) { return handler(createContext(__assign(__assign({}, event), { depth: depth }))); });
    };
    return ProcessManagerMock;
}());
exports.ProcessManagerMock = ProcessManagerMock;
//# sourceMappingURL=processmanager.mock.js.map