# ReplayerRef

```ts
type ReplayerRef = Pick<ReplayerHandle, 'play' | 'pause' | 'seek'>;
```

Defined in: [packages/rx-plugin-replay-react/src/replayer.tsx:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay-react/src/replayer.tsx#L24)

经 `ref` 拿到的命令句柄；加载完成前调用是空操作（`seek` 会记下目标时刻）。
