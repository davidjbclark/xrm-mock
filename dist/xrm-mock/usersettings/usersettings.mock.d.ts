/// <reference types="xrm" />
type SecurityRolePrivilegesInfo = Record<string, {
    id: string;
    businessUnitId: string;
    privilegeName: string;
    depth: number;
}>;
export declare class UserSettingsMock implements Xrm.UserSettings {
    dateFormattingInfo: Xrm.DateFormattingInfo;
    defaultDashboardId: string;
    isGuidedHelpEnabled: boolean;
    isHighContrastEnabled: boolean;
    isRTL: boolean;
    languageId: number;
    securityRolePrivileges: string[];
    securityRolePrivilegesInfo: SecurityRolePrivilegesInfo;
    securityRoles: string[];
    transactionCurrencyId: string;
    userId: string;
    userName: string;
    roles: Xrm.Collection.ItemCollection<Xrm.LookupValue>;
    transactionCurrency: Xrm.LookupValue;
    timeZoneOffset: number;
    constructor(components: IUserSettingsComponents);
    getSecurityRolePrivilegesInfo(successCallback?: (result: SecurityRolePrivilegesInfo) => void, errorCallback?: (error: Xrm.ErrorResponse) => void): Promise<SecurityRolePrivilegesInfo>;
    getTimeZoneOffsetMinutes(): number;
}
export interface IUserSettingsComponents {
    dateFormattingInfo?: Xrm.DateFormattingInfo;
    defaultDashboardId?: string;
    isGuidedHelpEnabled: boolean;
    isHighContrastEnabled: boolean;
    isRTL: boolean;
    languageId?: number;
    securityRolePrivileges?: string[];
    securityRolePrivilegesInfo?: SecurityRolePrivilegesInfo;
    securityRoles?: string[];
    transactionCurrencyId?: string;
    userId: string;
    userName: string;
    roles?: Xrm.Collection.ItemCollection<Xrm.LookupValue>;
    transactionCurrency?: Xrm.LookupValue;
    timeZoneOffset?: number;
}
export {};
