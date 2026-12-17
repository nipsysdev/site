export interface ChunkRetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  retryOn: (error: Error) => boolean;
}

const RETRY_ERROR_NAMES = ['ChunkLoadError', 'NetworkError'];
const RETRY_ERROR_MESSAGES = ['Loading chunk', 'timeout', 'Failed to fetch'];

const DEFAULT_CONFIG: ChunkRetryConfig = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  retryOn: (error: Error) => {
    return (
      RETRY_ERROR_NAMES.includes(error.name) ||
      RETRY_ERROR_MESSAGES.some((msg) => error.message.includes(msg))
    );
  },
};

export class ChunkRetryManager {
  private config: ChunkRetryConfig;
  private retryAttempts: Map<string, number> = new Map();
  private finalStats: Map<string, number> = new Map();

  constructor(config: Partial<ChunkRetryConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async retryChunkLoad(
    chunkId: string,
    loadFn: () => Promise<unknown>,
    attempt: number = 0,
  ): Promise<unknown> {
    try {
      const result = await loadFn();
      this.retryAttempts.delete(chunkId);
      return result;
    } catch (error) {
      const err = error as Error;

      if (!this.config.retryOn(err) || attempt >= this.config.maxRetries) {
        const finalAttempts = this.retryAttempts.get(chunkId) || 0;
        if (finalAttempts > 0) {
          this.finalStats.set(chunkId, finalAttempts);
        }
        this.retryAttempts.delete(chunkId);
        throw error;
      }

      const currentAttempts = this.retryAttempts.get(chunkId) || 0;
      this.retryAttempts.set(chunkId, currentAttempts + 1);

      const delay = Math.min(
        this.config.baseDelay * 2 ** attempt,
        this.config.maxDelay,
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
      return this.retryChunkLoad(chunkId, loadFn, attempt + 1);
    }
  }

  getRetryStats(): Record<string, number> {
    return {
      ...Object.fromEntries(this.retryAttempts.entries()),
      ...Object.fromEntries(this.finalStats.entries()),
    };
  }

  clearOldStats(): void {
    this.finalStats.clear();
  }
}
