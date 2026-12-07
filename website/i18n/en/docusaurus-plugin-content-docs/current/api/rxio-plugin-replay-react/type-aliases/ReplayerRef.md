# ReplayerRef

```ts
type ReplayerRef = Pick<ReplayerHandle, 'play' | 'pause' | 'seek'>;
```

Defined in: [rxio-plugin-replay-react/src/replayer.tsx:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-replay-react/src/replayer.tsx#L24)

经 `ref` 拿到的命令句柄；加载完成前调用是空操作（`seek` 会记下目标时刻）。
