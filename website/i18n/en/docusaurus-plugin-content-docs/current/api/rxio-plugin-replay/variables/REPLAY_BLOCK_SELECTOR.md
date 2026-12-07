# REPLAY_BLOCK_SELECTOR

```ts
const REPLAY_BLOCK_SELECTOR: '[data-rxio-replay-block]' = '[data-rxio-replay-block]';
```

Defined in: [rxio-plugin-replay/src/options.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/options.ts#L9)

永远并入 `record.blockSelector` 的选择器：给元素加上 `data-rxio-replay-block` 属性，
它在录像里就只剩一个同尺寸的占位块。应用不需要懂 rrweb 也能标出敏感区块。
