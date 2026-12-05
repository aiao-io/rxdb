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
