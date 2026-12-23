/// <reference types="xrm" />
export declare class PanelMock implements Xrm.Panel {
    loadPanelCalls: {
        url: string;
        title: string;
    }[];
    loadPanel(url: string, title: string): void;
}
