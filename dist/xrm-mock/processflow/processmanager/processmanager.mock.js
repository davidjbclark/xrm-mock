"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessManagerMock = void 0;
var stage_mock_1 = require("../stage/stage.mock");
var ProcessManagerMock = /** @class */ (function () {
    function ProcessManagerMock(enabledProcesses) {
        this.enabledProcesses = enabledProcesses;
    }
    ProcessManagerMock.prototype.addOnPreProcessStatusChange = function (handler) {
        throw new Error("Method not implemented.");
    };
    ProcessManagerMock.prototype.addOnPreStageChange = function (handler) {
        throw new Error("Method not implemented.");
    };
    ProcessManagerMock.prototype.removeOnPreProcessStatusChange = function (handler) {
        throw new Error("Method not implemented.");
    };
    ProcessManagerMock.prototype.removeOnPreStageChange = function (handler) {
        throw new Error("Method not implemented.");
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
            if (newProcess) {
                activeProcess.isRendered = function () { return false; };
                newProcess.isRendered = function () { return true; };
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
        throw new Error("add on process status change not implemented.");
    };
    ProcessManagerMock.prototype.removeOnProcessStatusChange = function (handler) {
        throw new Error("remove on process status change not implemented.");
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
        throw new Error("get status not implemented.");
    };
    ProcessManagerMock.prototype.setStatus = function (status, callbackFunction) {
        throw new Error("set status not implemented.");
    };
    ProcessManagerMock.prototype.getActiveStage = function () {
        var _a, _b;
        return (_b = (_a = this.getActiveProcess()) === null || _a === void 0 ? void 0 : _a.getStages()) === null || _b === void 0 ? void 0 : _b.get().find(function (stage) { return stage.getStatus() === "active"; });
    };
    ProcessManagerMock.prototype.setActiveStage = function (stageId, callbackFunction) {
        var activeProcess = this.getActiveProcess();
        var stages = activeProcess.getStages();
        var setStatus = "";
        stages.forEach(function (s) {
            if (s.getId() === stageId) {
                s._setStatus("active");
                setStatus = "active";
            }
            else {
                s._setStatus("inactive");
            }
        });
        if (callbackFunction) {
            callbackFunction(setStatus);
        }
    };
    ProcessManagerMock.prototype.getActivePath = function () {
        throw new Error("get active path not implemented");
    };
    ProcessManagerMock.prototype.getEnabledProcesses = function (callbackFunction) {
        callbackFunction(this.enabledProcesses);
    };
    ProcessManagerMock.prototype.getSelectedStage = function () {
        throw new Error("get selected not implemented");
    };
    ProcessManagerMock.prototype.addOnStageChange = function (handler) {
        throw new Error("add on stage change not implemented");
    };
    ProcessManagerMock.prototype.addOnStageSelected = function (handler) {
        throw new Error("add on stage selected not implemented");
    };
    ProcessManagerMock.prototype.removeOnStageChange = function (handler) {
        throw new Error("remove on stage change not implemented");
    };
    ProcessManagerMock.prototype.removeOnStageSelected = function (handler) {
        throw new Error("remove on stage selected not implemented");
    };
    ProcessManagerMock.prototype.moveNext = function (callbackFunction) {
        var _a, _b, _c;
        var stages = (_c = (_b = (_a = this.getActiveProcess()) === null || _a === void 0 ? void 0 : _a.getStages()) === null || _b === void 0 ? void 0 : _b.get()) !== null && _c !== void 0 ? _c : [];
        var index = stages.findIndex(function (stage) { return stage.getStatus() === "active"; });
        if (index < 0) {
            callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction("invalid");
            return;
        }
        var current = stages[index];
        var next = stages[index + 1];
        if (!next) {
            callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction("end");
            return;
        }
        if (!(current instanceof stage_mock_1.StageMock && next instanceof stage_mock_1.StageMock)) {
            callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction("invalid");
            return;
        }
        current._setStatus("inactive");
        next._setStatus("active");
        callbackFunction === null || callbackFunction === void 0 ? void 0 : callbackFunction("success");
    };
    ProcessManagerMock.prototype.movePrevious = function (callbackFunction) {
        throw new Error("move previous not implemented");
    };
    return ProcessManagerMock;
}());
exports.ProcessManagerMock = ProcessManagerMock;
//# sourceMappingURL=processmanager.mock.js.map