# ReplayerRef

```ts
type ReplayerRef = Pick<ReplayerHandle, 'play' | 'pause' | 'seek'>;
```

Defined in: [rx-plugin-replay-vue/src/replayer.ts:10](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-replay-vue/src/replayer.ts#L10)

经模板 `ref` 拿到的命令（`expose`）；加载完成前调用是空操作（`seek` 会记下目标时刻）。
