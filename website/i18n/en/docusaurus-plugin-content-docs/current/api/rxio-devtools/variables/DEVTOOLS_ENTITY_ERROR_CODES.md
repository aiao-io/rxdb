# DEVTOOLS_ENTITY_ERROR_CODES

```ts
const DEVTOOLS_ENTITY_ERROR_CODES: readonly [
  'ENTITY_NOT_FOUND',
  'ENTITY_AMBIGUOUS',
  'RXIO_NOT_READY',
  'KEYRING_LOCKED'
];
```

Defined in: [types.ts:333](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L333)

`ENTITY_DATA` 的结构化错误码。

## Remarks

面板据此分支处理，不匹配 `error` 文案（文案是给人看的，随时会改）。
尤其是 `ENTITY_NOT_FOUND`：它意味着**对端没有注册这个实体**（例如页面没装对应插件），
那是一个可解释的正常状态，不该按查询失败渲染。

生产端严、消费端宽：连接器只发这里列出的码，但
[isDevToolsMessage](/api/rxio-devtools/functions/isDevToolsMessage.md) 对 `errorCode` 仍只校验「非空字符串」，
新旧连接器 / 面板因此双向兼容。
