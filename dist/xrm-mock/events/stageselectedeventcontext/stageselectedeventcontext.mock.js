"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StageSelectedEventContextMock = void 0;
var stageselectedeventarguments_mock_1 = require("../stageselectedeventarguments/stageselectedeventarguments.mock");
var StageSelectedEventContextMock = /** @class */ (function () {
    function StageSelectedEventContextMock(eventContext, eventArgs) {
        if (eventArgs === void 0) { eventArgs = new stageselectedeventarguments_mock_1.StageSelectedEventArgumentsMock(); }
        this.eventContext = eventContext;
        this.eventArgs = eventArgs;
    }
    StageSelectedEventContextMock.prototype.getContext = function () {
        return this.eventContext.getContext();
    };
    StageSelectedEventContextMock.prototype.getDepth = function () {
        return this.eventContext.getDepth();
    };
    StageSelectedEventContextMock.prototype.getEventSource = function () {
        return this.eventContext.getEventSource();
    };
    StageSelectedEventContextMock.prototype.getFormContext = function () {
        return this.eventContext.getFormContext();
    };
    StageSelectedEventContextMock.prototype.getSharedVariable = function (key) {
        return this.eventContext.getSharedVariable(key);
    };
    StageSelectedEventContextMock.prototype.setSharedVariable = function (key, value) {
        this.eventContext.setSharedVariable(key, value);
    };
    StageSelectedEventContextMock.prototype.getEventArgs = function () {
        return this.eventArgs;
    };
    return StageSelectedEventContextMock;
}());
exports.StageSelectedEventContextMock = StageSelectedEventContextMock;
//# sourceMappingURL=stageselectedeventcontext.mock.js.map