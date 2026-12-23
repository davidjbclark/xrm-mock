"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StageChangeEventArgumentsMock = void 0;
var StageChangeEventArgumentsMock = /** @class */ (function () {
    function StageChangeEventArgumentsMock(stage, direction) {
        this.stage = stage;
        this.direction = direction;
        this.defaultPrevented = false;
    }
    StageChangeEventArgumentsMock.prototype.preventDefault = function () {
        this.defaultPrevented = true;
    };
    StageChangeEventArgumentsMock.prototype.isDefaultPrevented = function () {
        return this.defaultPrevented;
    };
    StageChangeEventArgumentsMock.prototype.getDirection = function () {
        return this.direction;
    };
    StageChangeEventArgumentsMock.prototype.getStage = function () {
        return this.stage;
    };
    return StageChangeEventArgumentsMock;
}());
exports.StageChangeEventArgumentsMock = StageChangeEventArgumentsMock;
//# sourceMappingURL=stagechangeeventarguments.mock.js.map