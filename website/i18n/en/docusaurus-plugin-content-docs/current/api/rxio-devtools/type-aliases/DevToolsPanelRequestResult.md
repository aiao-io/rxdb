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

Defined in: [v2/panel-endpoint.ts:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/panel-endpoint.ts#L61)

一次请求的结果；**永不 reject**——错误是值，调用方不需要 try/catch。
