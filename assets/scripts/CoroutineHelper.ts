export function createCoroutine() {
    const queue: any[] = [];
    const waiters: Array<(value?: any) => void> = [];
    return {
        next(value?: any) {
            if (waiters.length > 0) {
                const waiter = waiters.shift();
                waiter && waiter(value);
            } else {
                queue.push(value);
            }
        },
        wait(): Promise<any> {
            if (queue.length > 0) return Promise.resolve(queue.shift());
            return new Promise<any>((resolve) => {
                waiters.push(resolve);
            });
        },
    };
}
