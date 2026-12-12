import type { PlaitBoard } from '@plait/core';
import { describe, expect, it, vi } from 'vitest';

import { MAX_BOARD_IMAGE_BYTES, boardImageTooLarge, withFreeformImageLimit } from './freeform-images';

const file = (size: number): File => ({ name: 'photo.jpg', size, type: 'image/jpeg' }) as File;

function board() {
  const insertFragment = vi.fn();
  const rejected = vi.fn();
  const limited = withFreeformImageLimit({ insertFragment } as unknown as PlaitBoard, rejected);
  return { limited, insertFragment, rejected };
}

describe('画板图片上限', () => {
  it('上限本身放得进，超过一个字节就不行', () => {
    expect(boardImageTooLarge(file(MAX_BOARD_IMAGE_BYTES))).toBe(false);
    expect(boardImageTooLarge(file(MAX_BOARD_IMAGE_BYTES + 1))).toBe(true);
  });

  it('粘贴超过上限的图片：不交给 Plait 插入，交给 rejected', () => {
    const { limited, insertFragment, rejected } = board();
    const big = file(MAX_BOARD_IMAGE_BYTES + 1);
    limited.insertFragment({ files: [big] }, [0, 0]);
    expect(insertFragment).not.toHaveBeenCalled();
    expect(rejected).toHaveBeenCalledWith(big);
  });

  it('上限以内的图片与不带文件的粘贴照常交给 Plait', () => {
    const { limited, insertFragment, rejected } = board();
    const small = { files: [file(1_000)] };
    limited.insertFragment(small, [1, 2]);
    limited.insertFragment({ text: 'hello' }, [3, 4]);
    limited.insertFragment(null, [5, 6]);
    expect(insertFragment.mock.calls).toEqual([
      [small, [1, 2], undefined],
      [{ text: 'hello' }, [3, 4], undefined],
      [null, [5, 6], undefined]
    ]);
    expect(rejected).not.toHaveBeenCalled();
  });
});
