# WorktreeLockRelease

```ts
type WorktreeLockRelease = () => Promise<void>;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-locks.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/checkout/worktree-locks.ts#L15)

释放一把检出位锁，锁真正还掉之后才落定；重复调用无副作用。

## Returns

`Promise`&lt;`void`&gt;
