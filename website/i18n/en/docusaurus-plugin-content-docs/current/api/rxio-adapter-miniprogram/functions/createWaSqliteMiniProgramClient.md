# createWaSqliteMiniProgramClient()

```ts
function createWaSqliteMiniProgramClient(dbName, options): Promise<WaSqliteMiniProgramClient>;
```

Defined in: [rxio-adapter-miniprogram/src/create-client.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/create-client.ts#L97)

创建并初始化小程序专用 wa-sqlite 客户端。

## Parameters

| Parameter | Type                                                                                                                   |
| --------- | ---------------------------------------------------------------------------------------------------------------------- |
| `dbName`  | `string`                                                                                                               |
| `options` | [`WaSqliteMiniProgramAdapterOptions`](/api/rxio-adapter-miniprogram/type-aliases/WaSqliteMiniProgramAdapterOptions.md) |

## Returns

`Promise`&lt;[`WaSqliteMiniProgramClient`](/api/rxio-adapter-miniprogram/classes/WaSqliteMiniProgramClient.md)&gt;
