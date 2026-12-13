# EventOrigin

```ts
type EventOrigin = 'cross-tab';
```

Defined in: [rx/src/rx-events.ts:194](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/rx-events.ts#L194)

事件来源标记

- `undefined` 或不存在：本地当前 tab 产生的原始事件
- `'cross-tab'`：从其他 tab 通过 BroadcastChannel 接收的事件
