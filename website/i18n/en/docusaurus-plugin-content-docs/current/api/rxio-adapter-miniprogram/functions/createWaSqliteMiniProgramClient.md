# createWaSqliteMiniProgramClient()

```ts
function createWaSqliteMiniProgramClient(dbName, options): Promise<WaSqliteMiniProgramClient>;
```

Defined in: [rxio-adapter-miniprogram/src/create-client.ts:97](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/create-client.ts#L97)

创建并初始化小程序专用 wa-sqlite 客户端。

## Parameters

| Parameter | Type                                                                                                                   |
| --------- | ---------------------------------------------------------------------------------------------------------------------- |
| `dbName`  | `string`                                                                                                               |
| `options` | [`WaSqliteMiniProgramAdapterOptions`](/api/rxio-adapter-miniprogram/type-aliases/WaSqliteMiniProgramAdapterOptions.md) |

## Returns

`Promise`&lt;[`WaSqliteMiniProgramClient`](/api/rxio-adapter-miniprogram/classes/WaSqliteMiniProgramClient.md)&gt;
