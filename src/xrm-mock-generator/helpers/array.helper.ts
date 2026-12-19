export function findIndex(handlers: Xrm.Events.ContextSensitiveHandler[], handler: Xrm.Events.ContextSensitiveHandler): number {
    return handlers.indexOf(handler);
}

export function removeHandler(handlers: Xrm.Events.ContextSensitiveHandler[], handler: Xrm.Events.ContextSensitiveHandler): void {
    const index = findIndex(handlers, handler);
    if (index >= 0) handlers.splice(index, 1);
}
