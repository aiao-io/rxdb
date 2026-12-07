# CONFLICT_DETECTED_EVENT

```ts
const CONFLICT_DETECTED_EVENT: 'CONFLICT_DETECTED';
```

Defined in: [rxio/src/rxio-events.ts:133](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L133)

同步过程中检出冲突

## Remarks

只报「检出」，不代表同步就此停下——冲突的处置由冲突策略决定。
需要人工介入的那一部分另发 [CONFLICT\_PENDING\_EVENT](/api/rxio/variables/CONFLICT_PENDING_EVENT.md)。
