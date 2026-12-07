# ReplayerRef

```ts
type ReplayerRef = Pick<ReplayerHandle, 'play' | 'pause' | 'seek'>;
```

Defined in: [rxio-plugin-replay-vue/src/replayer.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-replay-vue/src/replayer.ts#L10)

经模板 `ref` 拿到的命令（`expose`）；加载完成前调用是空操作（`seek` 会记下目标时刻）。
