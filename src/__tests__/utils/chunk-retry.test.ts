import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChunkRetryManager } from '@/__tests__/helpers/chunk-retry-harness';

describe('chunk-retry', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('ChunkRetryManager', () => {
    describe('constructor', () => {
      it('uses default config when no config provided', () => {
        const manager = new ChunkRetryManager();
        const stats = manager.getRetryStats();
        expect(stats).toEqual({});
      });

      it('merges custom config with defaults', () => {
        const manager = new ChunkRetryManager({ maxRetries: 5 });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn = vi
          .fn()
          .mockRejectedValueOnce(chunkError)
          .mockRejectedValueOnce(chunkError)
          .mockRejectedValueOnce(chunkError)
          .mockRejectedValueOnce(chunkError)
          .mockRejectedValueOnce(chunkError)
          .mockResolvedValueOnce('success');

        const resultPromise = manager.retryChunkLoad('test-chunk', loadFn);
        resultPromise.catch(() => {}); // Prevent unhandled rejection warning

        return vi.runAllTimersAsync().then(async () => {
          await expect(resultPromise).resolves.toBe('success');
          expect(loadFn).toHaveBeenCalledTimes(6); // 1 initial + 5 retries
        });
      });
    });

    describe('retryChunkLoad', () => {
      it('returns result immediately on successful load', async () => {
        const manager = new ChunkRetryManager();
        const loadFn = vi.fn().mockResolvedValue('chunk-data');

        const resultPromise = manager.retryChunkLoad('test-chunk', loadFn);
        await vi.runAllTimersAsync();
        const result = await resultPromise;

        expect(result).toBe('chunk-data');
        expect(loadFn).toHaveBeenCalledTimes(1);
      });

      it('does not retry on successful load', async () => {
        const manager = new ChunkRetryManager();
        const loadFn = vi.fn().mockResolvedValue('success');

        const resultPromise = manager.retryChunkLoad('chunk-1', loadFn);
        await vi.runAllTimersAsync();
        await resultPromise;

        expect(loadFn).toHaveBeenCalledTimes(1);
      });

      it('retries on ChunkLoadError', async () => {
        const manager = new ChunkRetryManager({ baseDelay: 100 });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn = vi
          .fn()
          .mockRejectedValueOnce(chunkError)
          .mockResolvedValueOnce('success');

        const resultPromise = manager.retryChunkLoad('chunk-2', loadFn);
        await vi.runAllTimersAsync();
        const result = await resultPromise;

        expect(result).toBe('success');
        expect(loadFn).toHaveBeenCalledTimes(2);
      });

      it('retries on NetworkError', async () => {
        const manager = new ChunkRetryManager({ baseDelay: 100 });
        const networkError = new Error('Network failed');
        networkError.name = 'NetworkError';

        const loadFn = vi
          .fn()
          .mockRejectedValueOnce(networkError)
          .mockResolvedValueOnce('success');

        const resultPromise = manager.retryChunkLoad('chunk-3', loadFn);
        await vi.runAllTimersAsync();
        const result = await resultPromise;

        expect(result).toBe('success');
        expect(loadFn).toHaveBeenCalledTimes(2);
      });

      it('retries on error message containing "Loading chunk"', async () => {
        const manager = new ChunkRetryManager({ baseDelay: 100 });
        const error = new Error('Loading chunk 123 failed');

        const loadFn = vi
          .fn()
          .mockRejectedValueOnce(error)
          .mockResolvedValueOnce('success');

        const resultPromise = manager.retryChunkLoad('chunk-4', loadFn);
        await vi.runAllTimersAsync();
        const result = await resultPromise;

        expect(result).toBe('success');
        expect(loadFn).toHaveBeenCalledTimes(2);
      });

      it('retries on error message containing "timeout"', async () => {
        const manager = new ChunkRetryManager({ baseDelay: 100 });
        const error = new Error('Request timeout exceeded');

        const loadFn = vi
          .fn()
          .mockRejectedValueOnce(error)
          .mockResolvedValueOnce('success');

        const resultPromise = manager.retryChunkLoad('chunk-5', loadFn);
        await vi.runAllTimersAsync();
        const result = await resultPromise;

        expect(result).toBe('success');
        expect(loadFn).toHaveBeenCalledTimes(2);
      });

      it('retries on error message containing "Failed to fetch"', async () => {
        const manager = new ChunkRetryManager({ baseDelay: 100 });
        const error = new Error('Failed to fetch resource');

        const loadFn = vi
          .fn()
          .mockRejectedValueOnce(error)
          .mockResolvedValueOnce('success');

        const resultPromise = manager.retryChunkLoad('chunk-6', loadFn);
        await vi.runAllTimersAsync();
        const result = await resultPromise;

        expect(result).toBe('success');
        expect(loadFn).toHaveBeenCalledTimes(2);
      });

      it('does not retry on non-retryable errors', async () => {
        const manager = new ChunkRetryManager({ baseDelay: 100 });
        const error = new Error('Some other error');

        let errorCaught = false;
        const loadFn = vi.fn().mockImplementation(() => Promise.reject(error));

        try {
          await manager.retryChunkLoad('chunk-7', loadFn);
        } catch (e) {
          errorCaught = true;
          expect((e as Error).message).toBe('Some other error');
        }

        expect(errorCaught).toBe(true);
        expect(loadFn).toHaveBeenCalledTimes(1);
      });

      it('throws after max retries exceeded', async () => {
        const manager = new ChunkRetryManager({
          maxRetries: 2,
          baseDelay: 100,
        });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn = vi
          .fn()
          .mockImplementation(() => Promise.reject(chunkError));

        const resultPromise = manager.retryChunkLoad('chunk-8', loadFn);

        // Attach catch handler to prevent unhandled rejection warning
        resultPromise.catch(() => {});

        await vi.runAllTimersAsync();

        await expect(resultPromise).rejects.toThrow('Loading chunk failed');
        expect(loadFn).toHaveBeenCalledTimes(3);
      });

      it('uses exponential backoff for delays', async () => {
        const manager = new ChunkRetryManager({
          maxRetries: 3,
          baseDelay: 1000,
          maxDelay: 10000,
        });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn = vi
          .fn()
          .mockImplementation(() => Promise.reject(chunkError));

        const resultPromise = manager.retryChunkLoad('chunk-9', loadFn);

        resultPromise.catch(() => {});

        await vi.advanceTimersByTimeAsync(999);
        expect(loadFn).toHaveBeenCalledTimes(1);
        await vi.advanceTimersByTimeAsync(1);
        expect(loadFn).toHaveBeenCalledTimes(2);

        await vi.advanceTimersByTimeAsync(1999);
        expect(loadFn).toHaveBeenCalledTimes(2);
        await vi.advanceTimersByTimeAsync(1);
        expect(loadFn).toHaveBeenCalledTimes(3);

        await vi.advanceTimersByTimeAsync(3999);
        expect(loadFn).toHaveBeenCalledTimes(3);
        await vi.advanceTimersByTimeAsync(1);
        expect(loadFn).toHaveBeenCalledTimes(4);

        await vi.runAllTimersAsync();
        await expect(resultPromise).rejects.toThrow();
      });

      it('respects maxDelay cap', async () => {
        const manager = new ChunkRetryManager({
          maxRetries: 3,
          baseDelay: 1000,
          maxDelay: 2000,
        });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn = vi
          .fn()
          .mockImplementation(() => Promise.reject(chunkError));

        const resultPromise = manager.retryChunkLoad('chunk-10', loadFn);

        resultPromise.catch(() => {});

        await vi.runAllTimersAsync();

        await expect(resultPromise).rejects.toThrow();

        expect(loadFn).toHaveBeenCalledTimes(4);
      });

      it('succeeds after multiple retries', async () => {
        const manager = new ChunkRetryManager({
          maxRetries: 3,
          baseDelay: 100,
        });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn = vi
          .fn()
          .mockRejectedValueOnce(chunkError)
          .mockRejectedValueOnce(chunkError)
          .mockResolvedValueOnce('success');

        const resultPromise = manager.retryChunkLoad('chunk-11', loadFn);
        await vi.runAllTimersAsync();
        const result = await resultPromise;

        expect(result).toBe('success');
        expect(loadFn).toHaveBeenCalledTimes(3);
      });
    });
  });
});
