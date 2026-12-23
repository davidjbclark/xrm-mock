"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StageEventContextMock = void 0;
var StageEventContextMock = /** @class */ (function () {
    function StageEventContextMock(eventContext, eventArgs) {
        this.eventContext = eventContext;
        this.eventArgs = eventArgs;
    }
    StageEventContextMock.prototype.getContext = function () {
        return this.eventContext.getContext();
    };
    StageEventContextMock.prototype.getDepth = function () {
        return this.eventContext.getDepth();
    };
    StageEventContextMock.prototype.getEventSource = function () {
        return this.eventContext.getEventSource();
    };
    StageEventContextMock.prototype.getFormContext = function () {
        return this.eventContext.getFormContext();
    };
    StageEventContextMock.prototype.getSharedVariable = function (key) {
        return this.eventContext.getSharedVariable(key);
    };
    StageEventContextMock.prototype.setSharedVariable = function (key, value) {
        this.eventContext.setSharedVariable(key, value);
    };
    StageEventContextMock.prototype.getEventArgs = function () {
        return this.eventArgs;
    };
    return StageEventContextMock;
}());
exports.StageEventContextMock = StageEventContextMock;
//# sourceMappingURL=stageeventcontext.mock.js.map