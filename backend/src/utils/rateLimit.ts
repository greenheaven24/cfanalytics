export class RequestQueue {
  private queue: Array<() => Promise<unknown>> = [];
  private processing = false;
  private minDelayMs: number;

  constructor(minDelayMs = 500) {
    this.minDelayMs = minDelayMs;
  }

  enqueue<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          resolve(await fn());
        } catch (err) {
          reject(err);
        }
      });
      this.process();
    });
  }

  private async process() {
    if (this.processing) return;
    this.processing = true;
    while (this.queue.length > 0) {
      const fn = this.queue.shift()!;
      await fn();
      if (this.queue.length > 0) {
        await new Promise((r) => setTimeout(r, this.minDelayMs));
      }
    }
    this.processing = false;
  }
}
