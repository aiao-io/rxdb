import { describe, expect, it } from 'vitest';

const setupModules = import.meta.glob('./setup_rxio_*', {
  eager: true,
  import: 'default',
  query: '?raw'
});

describe('RxDB setup inventory', () => {
  it('keeps only the production sqlite-wasm setup', () => {
    expect(Object.keys(setupModules)).toEqual(['./setup_rxio_sqlite-wasm.ts']);
  });
});
