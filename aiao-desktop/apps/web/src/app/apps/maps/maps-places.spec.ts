import { describe, expect, it } from 'vitest';

import { mapLinks, samePlace } from './maps-places';

const apple = { title: 'Apple Park', latitude: 37.3349, longitude: -122.009 };

describe('samePlace', () => {
  it('同名同坐标是同一处', () => {
    expect(samePlace(apple, { ...apple })).toBe(true);
  });

  it('坐标差在小数点后第五位以下，仍是同一处', () => {
    expect(samePlace(apple, { ...apple, latitude: 37.334904, longitude: -122.009004 })).toBe(true);
  });

  it('坐标差到小数点后第四位，就是另一处', () => {
    expect(samePlace(apple, { ...apple, latitude: 37.3351 })).toBe(false);
    expect(samePlace(apple, { ...apple, longitude: -122.0092 })).toBe(false);
  });

  it('同一坐标但标题不同，是另一处（例如落针和有名字的地点）', () => {
    expect(samePlace(apple, { ...apple, title: 'Dropped Pin' })).toBe(false);
  });
});

describe('mapLinks', () => {
  it('使用选中地点构造路线和 3D 链接', () => {
    const links = mapLinks({ latitude: 48.8584, longitude: 2.2945 });
    const directions = new URL(links.directions);
    expect(directions.origin).toBe('https://www.openstreetmap.org');
    expect(directions.pathname).toBe('/directions');
    expect(directions.searchParams.get('to')).toBe('48.8584,2.2945');
    const view = new URL(links.threeD);
    expect(view.origin).toBe('https://demo.f4map.com');
    expect(new URLSearchParams(view.hash.slice(1)).get('lat')).toBe('48.8584');
  });
});
