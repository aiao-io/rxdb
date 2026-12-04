# DevToolsPanelUploadResult

```ts
type DevToolsPanelUploadResult =
  | {
      outcome: 'sent';
    }
  | {
      error: DevToolsErrorPayload;
      outcome: 'failed';
    };
```

Defined in: [v2/panel-endpoint.ts:73](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/panel-endpoint.ts#L73)

一次上传的结果。

## Remarks

`'sent'` 的字面意思就是它的全部含义：全部字节已按协议发出、upload 请求已得到 provider 的
`RESPONSE`，且在此之前没有收到针对这次上传的 `ERROR`。它**不是**「provider 已提交」。
理由见模块头第 2 条。
