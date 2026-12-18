"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StageMock = void 0;
var itemcollection_mock_1 = require("../../collection/itemcollection/itemcollection.mock");
var StageMock = /** @class */ (function () {
    function StageMock(id, name, status, category, steps) {
        this.id = id;
        this.name = name;
        this.status = status;
        this.category = category;
        this.steps = steps !== null && steps !== void 0 ? steps : [];
    }
    StageMock.prototype.getCategory = function () {
        var stageCategory = this.category;
        return {
            getValue: function () {
                return stageCategory;
            },
        };
    };
    StageMock.prototype.getEntityName = function () {
        throw new Error("get entity name not implemented");
    };
    StageMock.prototype.getId = function () {
        return this.id;
    };
    StageMock.prototype.getName = function () {
        return this.name;
    };
    StageMock.prototype.getStatus = function () {
        return this.status;
    };
    StageMock.prototype.getSteps = function () {
        // Older typings expose the original array. Keep its identity and native array methods.
        if (!("getLength" in this.steps)) {
            var steps = Object.isExtensible(this.steps) ? this.steps : this.steps.slice();
            var collection = new itemcollection_mock_1.ItemCollectionMock(steps);
            Object.defineProperties(steps, {
                get: { value: collection.get.bind(collection) },
                getLength: { value: collection.getLength.bind(collection) },
            });
            this.steps = steps;
        }
        return this.steps;
    };
    StageMock.prototype._setStatus = function (status) {
        this.status = status;
    };
    StageMock.prototype.getNavigationBehavior = function () {
        throw new Error("getNavigationBehavior not implemented");
    };
    return StageMock;
}());
exports.StageMock = StageMock;
//# sourceMappingURL=stage.mock.js.map