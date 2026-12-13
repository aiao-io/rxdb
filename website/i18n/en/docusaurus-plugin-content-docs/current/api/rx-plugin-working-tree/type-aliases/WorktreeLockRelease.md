# WorktreeLockRelease

```ts
type WorktreeLockRelease = () => Promise<void>;
```

Defined in: [packages/rx-plugin-working-tree/src/checkout/worktree-locks.ts:15](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/checkout/worktree-locks.ts#L15)

释放一把检出位锁，锁真正还掉之后才落定；重复调用无副作用。

## Returns

`Promise`&lt;`void`&gt;
