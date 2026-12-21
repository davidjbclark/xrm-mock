import { UtilityMock } from "../xrm-mock/utility/utility.mock";

export default class Utility {
  public static createUtility(context?: Xrm.GlobalContext, entity?: Xrm.Entity): UtilityMock {
    return new UtilityMock(context, entity);
  }
}
