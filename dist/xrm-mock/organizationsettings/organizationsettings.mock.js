"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrganizationSettingsMock = void 0;
var OrganizationSettingsMock = /** @class */ (function () {
    function OrganizationSettingsMock(components) {
        var _a, _b, _c, _d;
        this.baseCurrencyId = components.baseCurrencyId;
        this.defaultCountryCode = components.defaultCountryCode;
        this.isAutoSaveEnabled = components.isAutoSaveEnabled;
        this.languageId = components.languageId;
        this.organizationId = components.organizationId;
        this.uniqueName = components.uniqueName;
        this.useSkypeProtocol = components.useSkypeProtocol;
        this.baseCurrency = components.baseCurrency;
        this.attributes = components.attributes;
        this.organizationGeo = (_a = components.organizationGeo) !== null && _a !== void 0 ? _a : "";
        this.isTrialOrganization = (_b = components.isTrialOrganization) !== null && _b !== void 0 ? _b : false;
        this.organizationExpiryDate = (_c = components.organizationExpiryDate) !== null && _c !== void 0 ? _c : null;
        this.fullNameConventionCode = (_d = components.fullNameConventionCode) !== null && _d !== void 0 ? _d : 1;
    }
    return OrganizationSettingsMock;
}());
exports.OrganizationSettingsMock = OrganizationSettingsMock;
//# sourceMappingURL=organizationsettings.mock.js.map