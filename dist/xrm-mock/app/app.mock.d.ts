/// <reference types="xrm" />
import { SidePanesMock } from "./sidePanes.mock";
export declare class AppMock implements Xrm.App {
    globalNotifications: {
        [index: string]: Xrm.App.Notification;
    };
    private static count;
    constructor();
    addGlobalNotification(notification: Xrm.App.Notification): Xrm.Async.PromiseLike<string>;
    clearGlobalNotification(uniqueId: string): Xrm.Async.PromiseLike<string>;
    sidePanes: SidePanesMock;
}
