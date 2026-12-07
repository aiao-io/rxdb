# assertSupportedRxDBSystemVersions()

```ts
function assertSupportedRxDBSystemVersions(state): void;
```

Defined in: [rxio/src/system/migration.ts:310](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/migration.ts#L310)

断言库的版本不高于本进程支持的版本，否则拒绝打开。

## Parameters

| Parameter | Type                                                                       | Description                                                                          |
| --------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `state`   | [`RxDBSystemVersionState`](/api/rxio/interfaces/RxDBSystemVersionState.md) | [getRxDBSystemVersionState](/api/rxio/functions/getRxDBSystemVersionState.md) 的结果 |

## Returns

`void`

## Throws

[UnsupportedRxDBSystemVersionError](/api/rxio/classes/UnsupportedRxDBSystemVersionError.md) 任一号高于本进程常量时

## Remarks

只拦「库比客户端新」。落后（含全新库的 `0`）在这里一律放行——那是
[isCurrentRxDBSystemVersion](/api/rxio/functions/isCurrentRxDBSystemVersion.md) 接手、由适配器补迁移的正常路径，
在这里拦住会让所有需要升级的库都打不开。
