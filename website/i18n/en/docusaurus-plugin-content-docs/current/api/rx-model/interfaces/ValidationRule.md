# ValidationRule

Defined in: [packages/rx-model/src/query-builder/models/validation.interface.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/models/validation.interface.ts#L8)

验证规则

## Properties

### appliesTo? \{#appliesto\}

```ts
appliesTo?: PropertyType[];
```

Defined in: [packages/rx-model/src/query-builder/models/validation.interface.ts:17](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/models/validation.interface.ts#L17)

适用的字段类型（可选，undefined 表示适用于所有类型）

---

### message \{#message\}

```ts
message: string;
```

Defined in: [packages/rx-model/src/query-builder/models/validation.interface.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/models/validation.interface.ts#L22)

错误消息

---

### messageKey? \{#messagekey\}

```ts
messageKey?: string;
```

Defined in: [packages/rx-model/src/query-builder/models/validation.interface.ts:25](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/models/validation.interface.ts#L25)

内置文案目录键。

---

### name \{#name\}

```ts
name: string;
```

Defined in: [packages/rx-model/src/query-builder/models/validation.interface.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/models/validation.interface.ts#L12)

规则名称

---

### validate \{#validate\}

```ts
validate: context => boolean;
```

Defined in: [packages/rx-model/src/query-builder/models/validation.interface.ts:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/models/validation.interface.ts#L31)

验证函数

#### Parameters

| Parameter | Type                                                                 |
| --------- | -------------------------------------------------------------------- |
| `context` | [`ValidationContext`](/api/rx-model/interfaces/ValidationContext.md) |

#### Returns

`boolean`

true 表示通过，false 表示失败
