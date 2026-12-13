# JsonValue

```ts
type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | {
      [key: string]: JsonValue;
    };
```

Defined in: [packages/rx/src/entity/entity-value.utils.ts:296](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-value.utils.ts#L296)

JSON 可序列化的值。

## Remarks

[FieldValidationError.value](/api/rx/interfaces/FieldValidationError.md#value) 的类型上界：错误对象要能直接 `JSON.stringify` 后过网络，
因此 `Date` / `bigint` / `Uint8Array` 一律先规范化成字符串，无法安全转换的干脆不带。
