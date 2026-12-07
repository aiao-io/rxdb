---
sidebar_label: 'QueryBuilderConfig⟨T⟩'
---

# QueryBuilderConfig`<T>`

Defined in: [rxio-model/dist/query-builder/models/config.interface.d.ts:6](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/models/config.interface.d.ts#L6)

查询构建器配置

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Properties

### customOperators? \{#customoperators\}

```ts
customOperators?: OperatorDefinition[];
```

Defined in: [rxio-model/dist/query-builder/models/config.interface.d.ts:22](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/models/config.interface.d.ts#L22)

自定义操作符

---

### initialQuery? \{#initialquery\}

```ts
initialQuery?: QueryBuilderRuleGroup<T>;
```

Defined in: [rxio-model/dist/query-builder/models/config.interface.d.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/models/config.interface.d.ts#L14)

初始查询

---

### maxNestingLevel? \{#maxnestinglevel\}

```ts
maxNestingLevel?: number;
```

Defined in: [rxio-model/dist/query-builder/models/config.interface.d.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/models/config.interface.d.ts#L18)

最大嵌套层级（默认 5）

---

### readonly? \{#readonly\}

```ts
readonly?: boolean;
```

Defined in: [rxio-model/dist/query-builder/models/config.interface.d.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/models/config.interface.d.ts#L26)

是否只读模式

---

### schema? \{#schema\}

```ts
schema?: SchemaInfo;
```

Defined in: [rxio-model/dist/query-builder/models/config.interface.d.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/models/config.interface.d.ts#L10)

Schema 信息
