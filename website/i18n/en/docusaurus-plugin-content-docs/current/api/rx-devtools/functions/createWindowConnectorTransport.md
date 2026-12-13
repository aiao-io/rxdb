# createWindowConnectorTransport()

```ts
function createWindowConnectorTransport(): DevToolsConnectorTransport;
```

Defined in: [packages/rx-devtools/src/connector-transport.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/connector-transport.ts#L72)

浏览器实现：window 总线 + MessageChannel 私有端口。

## Returns

[`DevToolsConnectorTransport`](/api/rx-devtools/interfaces/DevToolsConnectorTransport.md)

现有 connector 行为的传输层。
