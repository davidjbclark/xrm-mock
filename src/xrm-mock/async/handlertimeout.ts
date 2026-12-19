export function withHandlerTimeout(event: "OnLoad" | "OnSave", handler: PromiseLike<void>): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`${event} handler timed out after 10 seconds`)), 10000);
        Promise.resolve(handler).then(resolve, reject).finally(() => clearTimeout(timer));
    });
}
