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
    describe('getRetryStats', () => {
      it('returns empty object initially', () => {
        const manager = new ChunkRetryManager();
        expect(manager.getRetryStats()).toEqual({});
      });

      it('tracks retry attempts for active retries', async () => {
        const manager = new ChunkRetryManager({ baseDelay: 100 });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        let resolveRetry: (value: unknown) => void = () => {};
        const loadFn = vi.fn().mockImplementation(() => {
          return new Promise((resolve, reject) => {
            if (loadFn.mock.calls.length === 1) {
              reject(chunkError);
            } else {
              resolveRetry = resolve;
            }
          });
        });

        const resultPromise = manager.retryChunkLoad('chunk-stats', loadFn);

        await vi.advanceTimersByTimeAsync(100);

        expect(manager.getRetryStats()).toEqual({ 'chunk-stats': 1 });

        resolveRetry('success');
        await vi.runAllTimersAsync();
        await resultPromise;

        expect(manager.getRetryStats()).toEqual({});
      });

      it('preserves final stats after failure', async () => {
        const manager = new ChunkRetryManager({
          maxRetries: 2,
          baseDelay: 100,
        });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn = vi
          .fn()
          .mockImplementation(() => Promise.reject(chunkError));

        const resultPromise = manager.retryChunkLoad('chunk-final', loadFn);

        resultPromise.catch(() => {});

        await vi.runAllTimersAsync();

        await expect(resultPromise).rejects.toThrow();

        expect(manager.getRetryStats()).toEqual({ 'chunk-final': 2 });
      });

      it('combines active and final stats', async () => {
        const manager = new ChunkRetryManager({
          maxRetries: 2,
          baseDelay: 100,
        });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn1 = vi
          .fn()
          .mockImplementation(() => Promise.reject(chunkError));
        const resultPromise1 = manager.retryChunkLoad('chunk-1', loadFn1);
        resultPromise1.catch(() => {}); // Prevent unhandled rejection
        await vi.runAllTimersAsync();
        await expect(resultPromise1).rejects.toThrow();

        let resolveRetry2: (value: unknown) => void = () => {};
        const loadFn2 = vi.fn().mockImplementation(() => {
          return new Promise((resolve, reject) => {
            if (loadFn2.mock.calls.length === 1) {
              reject(chunkError);
            } else {
              resolveRetry2 = resolve;
            }
          });
        });
        const resultPromise2 = manager.retryChunkLoad('chunk-2', loadFn2);
        await vi.advanceTimersByTimeAsync(100);

        const stats = manager.getRetryStats();
        expect(stats).toEqual({
          'chunk-1': 2,
          'chunk-2': 1,
        });

        resolveRetry2('success');
        await vi.runAllTimersAsync();
        await resultPromise2;
      });
    });

    describe('clearOldStats', () => {
      it('clears final stats', async () => {
        const manager = new ChunkRetryManager({
          maxRetries: 1,
          baseDelay: 100,
        });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn = vi
          .fn()
          .mockImplementation(() => Promise.reject(chunkError));
        const resultPromise = manager.retryChunkLoad('chunk-old', loadFn);
        resultPromise.catch(() => {}); // Prevent unhandled rejection
        await vi.runAllTimersAsync();
        await expect(resultPromise).rejects.toThrow();

        expect(manager.getRetryStats()).toEqual({ 'chunk-old': 1 });

        manager.clearOldStats();
        expect(manager.getRetryStats()).toEqual({});
      });

      it('does not affect active retries', async () => {
        const manager = new ChunkRetryManager({ baseDelay: 100 });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        let resolveRetry: (value: unknown) => void = () => {};
        const loadFn = vi.fn().mockImplementation(() => {
          return new Promise((resolve, reject) => {
            if (loadFn.mock.calls.length === 1) {
              reject(chunkError);
            } else {
              resolveRetry = resolve;
            }
          });
        });

        const resultPromise = manager.retryChunkLoad('chunk-active', loadFn);
        await vi.advanceTimersByTimeAsync(100);

        expect(manager.getRetryStats()).toEqual({ 'chunk-active': 1 });

        manager.clearOldStats();
        expect(manager.getRetryStats()).toEqual({ 'chunk-active': 1 });

        resolveRetry('success');
        await vi.runAllTimersAsync();
        await resultPromise;
      });
    });

    describe('custom retryOn function', () => {
      it('uses custom retryOn function', async () => {
        const manager = new ChunkRetryManager({
          baseDelay: 100,
          retryOn: (error) => error.message.includes('custom-retry'),
        });

        const retryableError = new Error('custom-retry error');
        const nonRetryableError = new Error('other error');

        const loadFn1 = vi
          .fn()
          .mockRejectedValueOnce(retryableError)
          .mockResolvedValueOnce('success');
        const result1 = manager.retryChunkLoad('chunk-custom-1', loadFn1);
        await vi.runAllTimersAsync();
        expect(await result1).toBe('success');
        expect(loadFn1).toHaveBeenCalledTimes(2);

        const loadFn2 = vi
          .fn()
          .mockImplementation(() => Promise.reject(nonRetryableError));
        const result2 = manager.retryChunkLoad('chunk-custom-2', loadFn2);
        result2.catch(() => {}); // Prevent unhandled rejection
        await vi.runAllTimersAsync();
        await expect(result2).rejects.toThrow('other error');
        expect(loadFn2).toHaveBeenCalledTimes(1);
      });
    });

    describe('edge cases', () => {
      it('handles concurrent chunk loads independently', async () => {
        const manager = new ChunkRetryManager({ baseDelay: 100 });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn1 = vi
          .fn()
          .mockRejectedValueOnce(chunkError)
          .mockResolvedValueOnce('chunk-a');
        const loadFn2 = vi
          .fn()
          .mockRejectedValueOnce(chunkError)
          .mockRejectedValueOnce(chunkError)
          .mockResolvedValueOnce('chunk-b');

        const result1Promise = manager.retryChunkLoad('chunk-a', loadFn1);
        const result2Promise = manager.retryChunkLoad('chunk-b', loadFn2);

        await vi.runAllTimersAsync();

        const [result1, result2] = await Promise.all([
          result1Promise,
          result2Promise,
        ]);

        expect(result1).toBe('chunk-a');
        expect(result2).toBe('chunk-b');
        expect(loadFn1).toHaveBeenCalledTimes(2);
        expect(loadFn2).toHaveBeenCalledTimes(3);
      });

      it('handles zero maxRetries', async () => {
        const manager = new ChunkRetryManager({
          maxRetries: 0,
          baseDelay: 100,
        });
        const chunkError = new Error('Loading chunk failed');
        chunkError.name = 'ChunkLoadError';

        const loadFn = vi
          .fn()
          .mockImplementation(() => Promise.reject(chunkError));

        const resultPromise = manager.retryChunkLoad('chunk-zero', loadFn);
        resultPromise.catch(() => {}); // Prevent unhandled rejection
        await vi.runAllTimersAsync();

        await expect(resultPromise).rejects.toThrow('Loading chunk failed');
        expect(loadFn).toHaveBeenCalledTimes(1);
      });

      it('handles undefined result from loadFn', async () => {
        const manager = new ChunkRetryManager();
        const loadFn = vi.fn().mockResolvedValue(undefined);

        const resultPromise = manager.retryChunkLoad('chunk-undefined', loadFn);
        await vi.runAllTimersAsync();
        const result = await resultPromise;

        expect(result).toBeUndefined();
        expect(loadFn).toHaveBeenCalledTimes(1);
      });

      it('handles null result from loadFn', async () => {
        const manager = new ChunkRetryManager();
        const loadFn = vi.fn().mockResolvedValue(null);

        const resultPromise = manager.retryChunkLoad('chunk-null', loadFn);
        await vi.runAllTimersAsync();
        const result = await resultPromise;

        expect(result).toBeNull();
        expect(loadFn).toHaveBeenCalledTimes(1);
      });
    });
  });
});
