# createWindowConnectorTransport()

```ts
function createWindowConnectorTransport(): DevToolsConnectorTransport;
```

Defined in: [connector-transport.ts:72](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/connector-transport.ts#L72)

浏览器实现：window 总线 + MessageChannel 私有端口。

## Returns

[`DevToolsConnectorTransport`](/api/rxio-devtools/interfaces/DevToolsConnectorTransport.md)

现有 connector 行为的传输层。
