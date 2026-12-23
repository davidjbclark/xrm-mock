type SecurityRolePrivilegesInfo = Record<string, {
  id: string;
  businessUnitId: string;
  privilegeName: string;
  depth: number;
}>;

export class UserSettingsMock implements Xrm.UserSettings {
  public dateFormattingInfo: Xrm.DateFormattingInfo;
  public defaultDashboardId: string;
  public isGuidedHelpEnabled: boolean;
  public isHighContrastEnabled: boolean;
  public isRTL: boolean;
  public languageId: number;
  public securityRolePrivileges: string[];
  public securityRolePrivilegesInfo: SecurityRolePrivilegesInfo;
  public securityRoles: string[];
  public transactionCurrencyId: string;
  public userId: string;
  public userName: string;
  public roles: Xrm.Collection.ItemCollection<Xrm.LookupValue>;
  public transactionCurrency: Xrm.LookupValue;
  public timeZoneOffset: number;

  constructor(components: IUserSettingsComponents) {
    this.dateFormattingInfo = components.dateFormattingInfo;
    this.defaultDashboardId = components.defaultDashboardId;
    this.isGuidedHelpEnabled = components.isGuidedHelpEnabled;
    this.isHighContrastEnabled = components.isHighContrastEnabled;
    this.isRTL = components.isRTL;
    this.languageId = components.languageId;
    this.securityRolePrivileges = components.securityRolePrivileges;
    this.securityRolePrivilegesInfo = components.securityRolePrivilegesInfo ?? {};
    this.securityRoles = components.securityRoles;
    this.transactionCurrencyId = components.transactionCurrencyId;
    this.userId = components.userId;
    this.userName = components.userName;
    this.roles = components.roles;
    this.transactionCurrency = components.transactionCurrency;
    this.timeZoneOffset = components.timeZoneOffset ?? 0;
  }

  public getSecurityRolePrivilegesInfo(
    successCallback?: (result: SecurityRolePrivilegesInfo) => void,
    errorCallback?: (error: Xrm.ErrorResponse) => void,
  ): Promise<SecurityRolePrivilegesInfo> {
    return Promise.resolve(this.securityRolePrivilegesInfo).then((info) => {
      successCallback?.(info);
      return info;
    }, (error) => {
      errorCallback?.(error);
      throw error;
    });
  }

  public getTimeZoneOffsetMinutes(): number {
    return this.timeZoneOffset;
  }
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
