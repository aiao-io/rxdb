import { describe, expect, it } from 'vitest';

import {
  CUPERTINO,
  PAN_STEP,
  TILE,
  arrowDelta,
  latAt,
  lonAt,
  mapScale,
  pinOffset,
  pointLatLon,
  tileUrl,
  worldX,
  worldY,
  zoomForBox
} from './maps-geo';

describe('arrowDelta', () => {
  it('四个方向键各平移一块瓦片的距离', () => {
    expect(arrowDelta('ArrowLeft')).toEqual([PAN_STEP, 0]);
    expect(arrowDelta('ArrowRight')).toEqual([-PAN_STEP, 0]);
    expect(arrowDelta('ArrowUp')).toEqual([0, PAN_STEP]);
    expect(arrowDelta('ArrowDown')).toEqual([0, -PAN_STEP]);
    expect(PAN_STEP).toBe(TILE);
  });

  it('其他键返回 null', () => {
    expect(arrowDelta('a')).toBeNull();
    expect(arrowDelta('Enter')).toBeNull();
  });
});

describe('pointLatLon', () => {
  it('中心点就是地图中心', () => {
    const point = pointLatLon(CUPERTINO.lat, CUPERTINO.lon, CUPERTINO.zoom, 0, 0);
    expect(point.lat).toBeCloseTo(CUPERTINO.lat, 6);
    expect(point.lon).toBeCloseTo(CUPERTINO.lon, 6);
  });

  it('偏移换算可逆：算出来的点再换算回同一世界坐标', () => {
    const dx = 137;
    const dy = -95;
    const point = pointLatLon(CUPERTINO.lat, CUPERTINO.lon, CUPERTINO.zoom, dx, dy);
    expect(worldX(point.lon, CUPERTINO.zoom) - worldX(CUPERTINO.lon, CUPERTINO.zoom)).toBeCloseTo(dx, 6);
    expect(worldY(point.lat, CUPERTINO.zoom) - worldY(CUPERTINO.lat, CUPERTINO.zoom)).toBeCloseTo(dy, 6);
  });
});

describe('zoomForBox / 投影往返', () => {
  it('包围盒越大缩放越小', () => {
    expect(zoomForBox([30, 50, -10, 10])).toBe(4);
    expect(zoomForBox([37.3, 37.4, -122.1, -122])).toBe(15);
  });

  it('世界像素与经纬度互逆', () => {
    expect(lonAt(worldX(CUPERTINO.lon, 12), 12)).toBeCloseTo(CUPERTINO.lon, 9);
    expect(latAt(worldY(CUPERTINO.lat, 12), 12)).toBeCloseTo(CUPERTINO.lat, 9);
  });
});

describe('mapScale', () => {
  it('随纬度和缩放显示对应的实际距离', () => {
    const equator = mapScale(0, 15);
    expect(equator.meters).toBe(200);
    expect(equator.pixels).toBeCloseTo(42, 0);
    expect(mapScale(60, 15).meters).toBe(mapScale(0, 16).meters);
    expect(mapScale(60, 15).pixels).toBeCloseTo(mapScale(0, 16).pixels);
    expect(mapScale(0, 10).meters).toBe(10_000);
  });
});

describe('pinOffset', () => {
  it('拖动后标记仍指向所选地点，并显示跨日期变更线的最近副本', () => {
    const view = { latitude: 10, longitude: 179.9, zoom: 8 };
    expect(pinOffset(view, view)).toEqual({ x: 0, y: 0 });
    const pin = pinOffset(view, { latitude: 10.1, longitude: -179.9 });
    expect(pin.x).toBeCloseTo((0.2 / 360) * (TILE << view.zoom));
    expect(pin.y).toBeLessThan(0);
  });
});

describe('tileUrl', () => {
  it('向 CARTO 提供会话 key 和当前瓦片样式与分辨率', () => {
    const url = new URL(tileUrl(5276, 12713, 15, false, true, 'test+key & value'));
    expect(url.origin).toBe('https://basemaps.cartocdn.com');
    expect(url.pathname).toBe('/rastertiles/voyager/15/5276/12713@2x.png');
    expect(url.searchParams.get('key')).toBe('test+key & value');
    const dark = new URL(tileUrl(5276, 12713, 15, true, false, 'test-key'));
    expect(dark.pathname).toBe('/dark_all/15/5276/12713.png');
    expect(dark.searchParams.get('key')).toBe('test-key');
  });
});
