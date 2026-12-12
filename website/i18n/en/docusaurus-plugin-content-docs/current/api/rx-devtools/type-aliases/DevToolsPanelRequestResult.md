# DevToolsPanelRequestResult

```ts
type DevToolsPanelRequestResult =
  | {
      outcome: 'ok';
      result: unknown;
    }
  | {
      error: DevToolsErrorPayload;
      outcome: 'failed';
    };
```

Defined in: [rx-devtools/src/v2/panel-endpoint.ts:61](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/panel-endpoint.ts#L61)

一次请求的结果；**永不 reject**——错误是值，调用方不需要 try/catch。
