# REPLAY_BLOCK_SELECTOR

```ts
const REPLAY_BLOCK_SELECTOR: "[data-rx-replay-block]" = '[data-rx-replay-block]';
```

Defined in: [rx-plugin-replay/src/options.ts:9](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/options.ts#L9)

永远并入 `record.blockSelector` 的选择器：给元素加上 `data-rx-replay-block` 属性，
它在录像里就只剩一个同尺寸的占位块。应用不需要懂 rrweb 也能标出敏感区块。
