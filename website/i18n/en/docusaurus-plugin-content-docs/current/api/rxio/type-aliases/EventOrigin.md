# EventOrigin

```ts
type EventOrigin = 'cross-tab';
```

Defined in: [rxio/src/rxio-events.ts:194](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L194)

事件来源标记

- `undefined` 或不存在：本地当前 tab 产生的原始事件
- `'cross-tab'`：从其他 tab 通过 BroadcastChannel 接收的事件
