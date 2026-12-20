import { entityData } from "../xrm-mock/entity/entity.mock";
import * as XrmMock from "../xrm-mock/index";
import Ui from "./ui";

export default class FormContext {
    public static createFormContext(entity?: XrmMock.IEntityComponents, ui?: XrmMock.IUiComponents,
                                    process?: Xrm.ProcessFlow.ProcessManager): XrmMock.FormContextMock {
        // Keep a supplied mock's handlers without taking it away from an existing form.
        const record = entity instanceof XrmMock.EntityMock && !entityData.has(entity)
            ? entity : new XrmMock.EntityMock(entity);
        return new XrmMock.FormContextMock(new XrmMock.DataMock(record, process), Ui.createUi(ui));
    }
}
