# WorktreeMode

```ts
type WorktreeMode = 'read_only' | 'writable';
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree.entity.ts:22](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/checkout/worktree.entity.ts#L22)

检出位能不能写。

- `read_only`：独立的快照库，用第二个只读实例浏览（US-313）
- `writable`：同一个库里的一套影子表，主实例挂上它读写、提交（US-314）；HEAD 只能是分支
