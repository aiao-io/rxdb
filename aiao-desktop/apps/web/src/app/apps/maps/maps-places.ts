import { CUPERTINO } from './maps-geo';

/** 一处地点：卡片上的标题与说明，以及地图中心和缩放级别。保存收藏、回到收藏都用它。 */
export interface PlaceSpot {
  readonly title: string;
  readonly subtitle: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly zoom: number;
}

/** 认出「同一个地方」只看标题和坐标。 */
type PlaceKey = Pick<PlaceSpot, 'title' | 'latitude' | 'longitude'>;

/** 坐标比较取小数点后几位：四位约十米，足够认出「同一个地方」。 */
const COORDINATE_DIGITS = 4;

const coordinate = (degrees: number): string => degrees.toFixed(COORDINATE_DIGITS);

/** 两处地点是不是同一个：同名，且经纬度到小数点后四位都一样。 */
export const samePlace = (a: PlaceKey, b: PlaceKey): boolean =>
  a.title === b.title &&
  coordinate(a.latitude) === coordinate(b.latitude) &&
  coordinate(a.longitude) === coordinate(b.longitude);

/** 默认视图及收藏的起点。 */
export const HOME_SPOT: PlaceSpot = {
  title: CUPERTINO.title,
  subtitle: CUPERTINO.sub,
  latitude: CUPERTINO.lat,
  longitude: CUPERTINO.lon,
  zoom: CUPERTINO.zoom
};

/** 可离线选中的演示地标。 */
export const MAP_LANDMARKS: readonly PlaceSpot[] = [
  HOME_SPOT,
  {
    title: 'Eiffel Tower',
    subtitle: 'Champ de Mars · Paris, France',
    latitude: 48.8584,
    longitude: 2.2945,
    zoom: 16
  },
  {
    title: 'Golden Gate Bridge',
    subtitle: 'Golden Gate Strait · San Francisco, CA',
    latitude: 37.8199,
    longitude: -122.4783,
    zoom: 15
  }
];

/** 路线保留目的地，出发地由用户在在线地图里选择。 */
export function mapLinks({ latitude, longitude }: Pick<PlaceSpot, 'latitude' | 'longitude'>): {
  directions: string;
  threeD: string;
} {
  return {
    directions: `https://www.openstreetmap.org/directions?to=${latitude},${longitude}`,
    threeD: `https://demo.f4map.com/#lat=${latitude}&lon=${longitude}&zoom=18`
  };
}
