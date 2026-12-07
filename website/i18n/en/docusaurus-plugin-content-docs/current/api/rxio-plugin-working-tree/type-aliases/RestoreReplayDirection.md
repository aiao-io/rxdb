# RestoreReplayDirection

```ts
type RestoreReplayDirection = 'reverse';
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:90](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L90)

重放方向。

## Remarks

v1 只允许恢复 HEAD 沿父链可达的 commit（FR-033），所以它恒为 `'reverse'`——恢复祖先 =
从 HEAD 往回逐个应用 `inversePatch`。它仍然是诊断里的一个**字段**而不是一句写死的文案：
拿到 [RestoreIncompatibility](/api/rxio-plugin-working-tree/interfaces/RestoreIncompatibility.md) 的人（日志、上报、用户）据此知道该去翻那个 commit 的
`inversePatch` 而不是 `patch`，不需要先知道「v1 只能往回走」这条背景。
