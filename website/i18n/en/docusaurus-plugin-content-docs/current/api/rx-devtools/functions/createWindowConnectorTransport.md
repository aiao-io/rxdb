# createWindowConnectorTransport()

```ts
function createWindowConnectorTransport(): DevToolsConnectorTransport;
```

Defined in: [rx-devtools/src/connector-transport.ts:72](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/connector-transport.ts#L72)

浏览器实现：window 总线 + MessageChannel 私有端口。

## Returns

[`DevToolsConnectorTransport`](/api/rx-devtools/interfaces/DevToolsConnectorTransport.md)

现有 connector 行为的传输层。
