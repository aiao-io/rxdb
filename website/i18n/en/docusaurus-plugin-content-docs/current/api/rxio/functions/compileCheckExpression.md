# compileCheckExpression()

```ts
function compileCheckExpression(metadata, check): string;
```

Defined in: [rxio/src/entity/check-constraint.ts:442](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/check-constraint.ts#L442)

编译实体级 CHECK 为规范化 SQL 表达式（不含 `CHECK (...)` 包装）。

## Parameters

| Parameter  | Type                                                                               | Description                             |
| ---------- | ---------------------------------------------------------------------------------- | --------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                       | `transitionMetadata()` 产出的实体元数据 |
| `check`    | [`EntityCheckMetadataOptions`](/api/rxio/interfaces/EntityCheckMetadataOptions.md) | 实体级 CHECK 声明                       |

## Returns

`string`

规范化表达式：列名双引号定界、字面量按列类型编译，两后端同一条语句

## Throws

[RxDBError](/api/rxio/classes/RxDBError.md) 白名单外的操作符、关系路径、JSON / 键值 / 二进制 / 加密列、
超值域字面量等，消息点名约束与原因（AC#9 / AC#15）
