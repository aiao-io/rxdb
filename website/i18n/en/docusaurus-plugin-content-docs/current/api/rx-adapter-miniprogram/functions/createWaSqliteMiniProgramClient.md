# createWaSqliteMiniProgramClient()

```ts
function createWaSqliteMiniProgramClient(dbName, options): Promise<WaSqliteMiniProgramClient>;
```

Defined in: [rx-adapter-miniprogram/src/create-client.ts:97](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-miniprogram/src/create-client.ts#L97)

创建并初始化小程序专用 wa-sqlite 客户端。

## Parameters

| Parameter | Type                                                                                                                 |
| --------- | -------------------------------------------------------------------------------------------------------------------- |
| `dbName`  | `string`                                                                                                             |
| `options` | [`WaSqliteMiniProgramAdapterOptions`](/api/rx-adapter-miniprogram/type-aliases/WaSqliteMiniProgramAdapterOptions.md) |

## Returns

`Promise`&lt;[`WaSqliteMiniProgramClient`](/api/rx-adapter-miniprogram/classes/WaSqliteMiniProgramClient.md)&gt;
