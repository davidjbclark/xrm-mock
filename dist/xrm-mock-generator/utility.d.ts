/// <reference types="xrm" />
import { UtilityMock } from "../xrm-mock/utility/utility.mock";
export default class Utility {
    static createUtility(context?: Xrm.GlobalContext, entity?: Xrm.Entity): UtilityMock;
}
