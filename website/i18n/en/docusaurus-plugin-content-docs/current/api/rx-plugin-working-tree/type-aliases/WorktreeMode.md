# WorktreeMode

```ts
type WorktreeMode = 'read_only' | 'writable';
```

Defined in: [packages/rx-plugin-working-tree/src/checkout/worktree.entity.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/checkout/worktree.entity.ts#L22)

检出位能不能写。

- `read_only`：独立的快照库，用第二个只读实例浏览（US-313）
- `writable`：同一个库里的一套影子表，主实例挂上它读写、提交（US-314）；HEAD 只能是分支
