# QueryRuleProps

Defined in: [rx-model-react/src/query-builder/query-rule/query-rule.tsx:26](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-react/src/query-builder/query-rule/query-rule.tsx#L26)

[QueryRule](/api/rx-model-react/functions/QueryRule.md) 的 props。

## Properties

### errors? \{#errors\}

```ts
errors?: ValidationError[];
```

Defined in: [rx-model-react/src/query-builder/query-rule/query-rule.tsx:32](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-react/src/query-builder/query-rule/query-rule.tsx#L32)

校验错误列表。

---

### fields \{#fields\}

```ts
fields: FieldMetadata[];
```

Defined in: [rx-model-react/src/query-builder/query-rule/query-rule.tsx:30](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-react/src/query-builder/query-rule/query-rule.tsx#L30)

字段列表。

---

### onRemove? \{#onremove\}

```ts
onRemove?: () => void;
```

Defined in: [rx-model-react/src/query-builder/query-rule/query-rule.tsx:36](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-react/src/query-builder/query-rule/query-rule.tsx#L36)

删除规则。

#### Returns

`void`

---

### onUpdate? \{#onupdate\}

```ts
onUpdate?: (event) => void;
```

Defined in: [rx-model-react/src/query-builder/query-rule/query-rule.tsx:34](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-react/src/query-builder/query-rule/query-rule.tsx#L34)

规则更新。

#### Parameters

| Parameter       | Type                                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `event`         | \{ `id`: `string`; `updates`: `Partial`&lt;[`UIRuleWithWhere`](/api/rx-model-react/type-aliases/UIRuleWithWhere.md)&gt;; \} |
| `event.id`      | `string`                                                                                                                    |
| `event.updates` | `Partial`&lt;[`UIRuleWithWhere`](/api/rx-model-react/type-aliases/UIRuleWithWhere.md)&gt;                                   |

#### Returns

`void`

---

### rule \{#rule\}

```ts
rule: UIRuleWithWhere;
```

Defined in: [rx-model-react/src/query-builder/query-rule/query-rule.tsx:28](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-react/src/query-builder/query-rule/query-rule.tsx#L28)

规则。
