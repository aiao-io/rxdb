import type { PlaitImageBoard } from '@plait/common';
import type { PlaitBoard } from '@plait/core';

/** 为 Plait Angular 画板提供 foreignObject 内的图片渲染。 */
export function withFreeformImages(board: PlaitBoard): PlaitBoard {
  (board as PlaitBoard & PlaitImageBoard).renderImage = (container, { imageItem }) => {
    const image = container.ownerDocument.createElement('img');
    image.className = 'ff-board-image';
    image.alt = '';
    image.draggable = false;
    image.src = imageItem.url;
    container.appendChild(image);

    return {
      update: ({ imageItem }) => {
        if (imageItem) image.src = imageItem.url;
      },
      destroy: () => image.remove()
    };
  };
  return board;
}

/**
 * 插进画板的图片上限（十进制 8 MB）。图片以 data URL 整张内嵌在画板 JSON 里，之后每一笔编辑都要克隆、序列化并整行重写
 * 这份 JSON：图片越大每次落笔越卡、库文件膨胀越快。8 MB 放得下常见的手机照片。
 */
export const MAX_BOARD_IMAGE_BYTES = 8_000_000;

export const boardImageTooLarge = (file: Blob): boolean => file.size > MAX_BOARD_IMAGE_BYTES;

/** 粘贴进画板的图片同样受上限约束：超过上限的不交给 Plait 插入，交给 `rejected` 提示用户。要排在 `withDraw` 之后。 */
export function withFreeformImageLimit(board: PlaitBoard, rejected: (file: File) => void): PlaitBoard {
  const { insertFragment } = board;
  board.insertFragment = (data, point, operation) => {
    const file = data?.files?.[0];
    if (file && boardImageTooLarge(file)) return rejected(file);
    insertFragment(data, point, operation);
  };
  return board;
}
