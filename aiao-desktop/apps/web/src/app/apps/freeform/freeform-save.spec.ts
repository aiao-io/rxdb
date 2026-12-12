import { describe, expect, it, vi } from 'vitest';

import { FreeformSave } from './freeform-save';

const first = [{ id: 'circle' }];
const second = [...first, { id: 'text' }];
const third = [...second, { id: 'ink' }];

describe('FreeformSave', () => {
  it('serializes writes and saves the latest complete canvas', async () => {
    const gate = Promise.withResolvers<void>();
    const write = vi.fn().mockReturnValueOnce(gate.promise).mockResolvedValue(undefined);
    const save = new FreeformSave(write);
    const started = save.capture(first);
    void save.capture(second);
    void save.capture(third);
    expect(save.saving()).toBe(true);
    expect(write.mock.calls).toEqual([[first]]);
    gate.resolve();
    await started;
    expect(write.mock.calls).toEqual([[first], [third]]);
    expect(save.saving()).toBe(false);
  });

  it('waits for queued edits before allowing navigation', async () => {
    const initial = Promise.withResolvers<void>();
    const latest = Promise.withResolvers<void>();
    const write = vi.fn().mockReturnValueOnce(initial.promise).mockReturnValueOnce(latest.promise);
    const save = new FreeformSave(write);
    void save.capture(first);
    void save.capture(second);
    const finished = vi.fn();
    const settled = save.whenSaved().then(finished);

    initial.resolve();
    await vi.waitFor(() => expect(write.mock.calls).toEqual([[first], [second]]));
    expect(finished).not.toHaveBeenCalled();

    latest.resolve();
    await settled;
    expect(finished).toHaveBeenCalledWith(true);
  });

  it('retains edits made during a failed write and retries the latest canvas', async () => {
    const error = new Error('storage unavailable');
    const gate = Promise.withResolvers<void>();
    const write = vi.fn().mockReturnValueOnce(gate.promise).mockResolvedValue(undefined);
    const save = new FreeformSave(write);
    const started = save.capture(first);
    void save.capture(second);
    const settled = save.whenSaved();
    gate.reject(error);
    await expect(settled).resolves.toBe(false);
    await started;
    expect(save.failure()).toBe(error);
    await save.capture(third);
    expect(write).toHaveBeenCalledTimes(1);
    await save.retry();
    expect(write.mock.calls).toEqual([[first], [third]]);
    expect(save.failure()).toBeNull();
  });

  it('changes the visible canvas only after a clear commits', async () => {
    const error = new Error('clear failed');
    const write = vi.fn().mockRejectedValueOnce(error).mockResolvedValue(undefined);
    const save = new FreeformSave(write);
    const reset = vi.fn();
    await save.clear(reset);
    expect(reset).not.toHaveBeenCalled();
    expect(save.failure()).toBe(error);
    await save.retry();
    expect(write.mock.calls).toEqual([[[]], [[]]]);
    expect(reset).toHaveBeenCalledOnce();
    expect(save.failure()).toBeNull();
  });

  it('lets the window close once queued edits are written', async () => {
    const gate = Promise.withResolvers<void>();
    const save = new FreeformSave(vi.fn().mockReturnValueOnce(gate.promise));
    void save.capture(first);
    const closing = save.confirmClose();
    gate.resolve();
    await expect(closing).resolves.toBe(true);
  });

  it('blocks the first close after a failed write and discards on a second close for the same failure', async () => {
    const write = vi.fn().mockRejectedValue(new Error('storage unavailable'));
    const save = new FreeformSave(write);
    await save.capture(first);
    await expect(save.confirmClose()).resolves.toBe(false);
    await expect(save.confirmClose()).resolves.toBe(true);
  });

  it('asks again when a retry fails with a new error', async () => {
    const write = vi.fn().mockRejectedValueOnce(new Error('first')).mockRejectedValueOnce(new Error('second'));
    const save = new FreeformSave(write);
    await save.capture(first);
    await expect(save.confirmClose()).resolves.toBe(false);
    await save.retry();
    await expect(save.confirmClose()).resolves.toBe(false);
    await expect(save.confirmClose()).resolves.toBe(true);
  });

  it('treats a falsy rejection reason as a failure that still needs confirming', async () => {
    const save = new FreeformSave(vi.fn().mockRejectedValue(undefined));
    await save.capture(first);
    expect(save.failure()).toBeUndefined();
    await expect(save.confirmClose()).resolves.toBe(false);
  });
});
