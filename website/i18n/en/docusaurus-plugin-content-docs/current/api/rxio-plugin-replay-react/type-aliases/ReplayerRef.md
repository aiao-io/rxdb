# ReplayerRef

```ts
type ReplayerRef = Pick<ReplayerHandle, 'play' | 'pause' | 'seek'>;
```

Defined in: [rxio-plugin-replay-react/src/replayer.tsx:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-replay-react/src/replayer.tsx#L24)

经 `ref` 拿到的命令句柄；加载完成前调用是空操作（`seek` 会记下目标时刻）。
