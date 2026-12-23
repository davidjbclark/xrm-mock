"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StageChangeEventContextMock = void 0;
var stagechangeeventarguments_mock_1 = require("../stagechangeeventarguments/stagechangeeventarguments.mock");
var StageChangeEventContextMock = /** @class */ (function () {
    function StageChangeEventContextMock(eventContext, eventArgs) {
        if (eventArgs === void 0) { eventArgs = new stagechangeeventarguments_mock_1.StageChangeEventArgumentsMock(); }
        this.eventContext = eventContext;
        this.eventArgs = eventArgs;
    }
    StageChangeEventContextMock.prototype.getContext = function () {
        return this.eventContext.getContext();
    };
    StageChangeEventContextMock.prototype.getDepth = function () {
        return this.eventContext.getDepth();
    };
    StageChangeEventContextMock.prototype.getEventSource = function () {
        return this.eventContext.getEventSource();
    };
    StageChangeEventContextMock.prototype.getFormContext = function () {
        return this.eventContext.getFormContext();
    };
    StageChangeEventContextMock.prototype.getSharedVariable = function (key) {
        return this.eventContext.getSharedVariable(key);
    };
    StageChangeEventContextMock.prototype.setSharedVariable = function (key, value) {
        this.eventContext.setSharedVariable(key, value);
    };
    StageChangeEventContextMock.prototype.getEventArgs = function () {
        return this.eventArgs;
    };
    return StageChangeEventContextMock;
}());
exports.StageChangeEventContextMock = StageChangeEventContextMock;
//# sourceMappingURL=stagechangeeventcontext.mock.js.map