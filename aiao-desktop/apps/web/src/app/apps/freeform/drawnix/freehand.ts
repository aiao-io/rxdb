import { CommonElementFlavour, Generator, createActiveGenerator, hasResizeHandle } from '@plait/common';
import {
  ACTIVE_STROKE_WIDTH,
  DEFAULT_COLOR,
  PlaitBoard,
  RectangleClient,
  ThemeColorMode,
  isPointInPolygon,
  rotateAntiPointsByElement,
  setStrokeLinecap,
  type PlaitElement,
  type PlaitPluginElementContext,
  type Point
} from '@plait/core';
import {
  DefaultDrawStyle,
  getStrokeWidthByElement,
  isClosedCustomGeometry,
  isClosedPoints,
  isHitPolyLine,
  type PlaitCommonGeometry
} from '@plait/draw';

export const PEN = 'feltTipPen';
export const ERASER = 'eraser';
export const FREEHAND_TYPE = 'freehand';

export type Freehand = PlaitCommonGeometry<typeof FREEHAND_TYPE, Point[], typeof PEN>;

export const isFreehand = (element: PlaitElement): element is Freehand => element.type === FREEHAND_TYPE;

export function hitFreehand(board: PlaitBoard, element: Freehand, point: Point): boolean {
  const local = rotateAntiPointsByElement(board, point, element) ?? point;
  return (
    isHitPolyLine(element.points, local) || (isClosedPoints(element.points) && isPointInPolygon(local, element.points))
  );
}

// Drawnix 用三点高斯窗口平滑路径，镜像端点保持起笔和收笔位置。
function smoothCurve(points: Point[]): Point[] {
  const neighborWeight = Math.exp(-0.5);
  const divisor = 1 + 2 * neighborWeight;
  return points.map(([x, y], index) => {
    if (index === 0 || index === points.length - 1) return [x, y];
    const [ax, ay] = points[index - 1];
    const [bx, by] = points[index + 1];
    return [(x + neighborWeight * (ax + bx)) / divisor, (y + neighborWeight * (ay + by)) / divisor];
  });
}

export class FreehandGenerator extends Generator<Freehand> {
  canDraw(element: Freehand): boolean {
    return element.points.length > 1;
  }

  protected draw(element: Freehand): SVGGElement {
    const dark = this.board.theme.themeColorMode === ThemeColorMode.dark;
    const defaultFill =
      isClosedCustomGeometry(this.board, element) ?
        dark ? '#434343'
        : '#fff'
      : DefaultDrawStyle.fill;
    const g = PlaitBoard.getRoughSVG(this.board).curve(smoothCurve(element.points), {
      strokeWidth: getStrokeWidthByElement(element),
      stroke: element.strokeColor ?? (dark ? '#fff' : DEFAULT_COLOR),
      fill: element.fill ?? defaultFill,
      fillStyle: 'solid'
    });
    setStrokeLinecap(g, 'round');
    return g;
  }
}

export class FreehandElement extends CommonElementFlavour<Freehand, PlaitBoard> {
  private generator!: FreehandGenerator;
  private activeGenerator!: ReturnType<typeof createActiveGenerator<Freehand>>;

  override initialize(): void {
    super.initialize();
    this.generator = new FreehandGenerator(this.board);
    this.activeGenerator = createActiveGenerator(this.board, {
      getRectangle: element => RectangleClient.getRectangleByPoints(element.points),
      getStrokeWidth: () => ACTIVE_STROKE_WIDTH,
      getStrokeOpacity: () => 1,
      hasResizeHandle: () => hasResizeHandle(this.board, this.element)
    });
    this.generator.processDrawing(this.element, this.getElementG());
  }

  onContextChanged(
    value: PlaitPluginElementContext<Freehand, PlaitBoard>,
    previous: PlaitPluginElementContext<Freehand, PlaitBoard>
  ): void {
    if (value.element !== previous.element || value.hasThemeChanged) {
      this.generator.processDrawing(this.element, this.getElementG());
    }
    this.activeGenerator.processDrawing(this.element, PlaitBoard.getActiveHost(this.board), {
      selected: this.selected
    });
  }

  override destroy(): void {
    this.activeGenerator.destroy();
    super.destroy();
  }
}
