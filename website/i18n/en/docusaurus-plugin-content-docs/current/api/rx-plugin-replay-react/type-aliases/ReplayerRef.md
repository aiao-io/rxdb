# ReplayerRef

```ts
type ReplayerRef = Pick<ReplayerHandle, 'play' | 'pause' | 'seek'>;
```

Defined in: [rx-plugin-replay-react/src/replayer.tsx:24](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-replay-react/src/replayer.tsx#L24)

经 `ref` 拿到的命令句柄；加载完成前调用是空操作（`seek` 会记下目标时刻）。
