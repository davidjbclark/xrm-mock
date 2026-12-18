import { UserSettingsMock, XrmMockGenerator } from "../../src";

describe("UserSettingsMock.getSecurityRolePrivilegesInfo", () => {
  it("defaults to an empty dictionary on the global context", async () => {
    XrmMockGenerator.initialise();
    const settings = Xrm.Utility.getGlobalContext().userSettings;
    await expect(settings.getSecurityRolePrivilegesInfo()).resolves.toEqual({});
  });

  it("provides the configured privileges through a promise and a callback", async () => {
    const privileges = {
      read: { id: "read", businessUnitId: "unit", privilegeName: "prvReadAccount", depth: 1 },
    };
    const settings = new UserSettingsMock({
      isGuidedHelpEnabled: false,
      isHighContrastEnabled: false,
      isRTL: false,
      userId: "1",
      userName: "Alex",
      securityRolePrivilegesInfo: privileges,
    });
    const callback = jest.fn();
    const result = settings.getSecurityRolePrivilegesInfo(callback);
    expect(callback).not.toHaveBeenCalled();
    await expect(result).resolves.toEqual(privileges);
    expect(callback).toHaveBeenCalledWith(privileges);
  });
});
