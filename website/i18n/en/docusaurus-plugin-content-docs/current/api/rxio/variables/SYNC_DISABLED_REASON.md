# SYNC_DISABLED_REASON

```ts
const SYNC_DISABLED_REASON: 'sync is disabled (RxDBSync.enabled = false)';
```

Defined in: [rxio/src/sync-contract/sync-type-utils.ts:175](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/sync-type-utils.ts#L175)

`RxDBSync.enabled` 被关闭时的原因短语

## Remarks

与 SYNC\_TYPE\_INELIGIBILITY 分开：前者说「这类仓库天生就没有这个方向」，
是配置决定的；这条说「有能力但被人关掉了」，改一行记录就能恢复。调用方（以及用户）
需要能分清这两件事。
