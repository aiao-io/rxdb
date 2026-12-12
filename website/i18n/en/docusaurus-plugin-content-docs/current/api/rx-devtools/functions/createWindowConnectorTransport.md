# createWindowConnectorTransport()

```ts
function createWindowConnectorTransport(): DevToolsConnectorTransport;
```

Defined in: [rx-devtools/src/connector-transport.ts:72](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/connector-transport.ts#L72)

浏览器实现：window 总线 + MessageChannel 私有端口。

## Returns

[`DevToolsConnectorTransport`](/api/rx-devtools/interfaces/DevToolsConnectorTransport.md)

现有 connector 行为的传输层。
