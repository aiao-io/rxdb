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

Defined in: [packages/rx-devtools/src/v2/panel-endpoint.ts:61](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/panel-endpoint.ts#L61)

一次请求的结果；**永不 reject**——错误是值，调用方不需要 try/catch。
