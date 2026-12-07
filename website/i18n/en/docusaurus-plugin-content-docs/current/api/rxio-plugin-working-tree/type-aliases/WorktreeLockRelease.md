# WorktreeLockRelease

```ts
type WorktreeLockRelease = () => Promise<void>;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-locks.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-locks.ts#L15)

释放一把检出位锁，锁真正还掉之后才落定；重复调用无副作用。

## Returns

`Promise`&lt;`void`&gt;
