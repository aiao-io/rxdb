---
sidebar_label: 'QueryConverter⟨T⟩'
---

# QueryConverter`<T>`

Defined in: [rxio-model/src/query-builder/services/query-converter.service.ts:26](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/query-converter.service.ts#L26)

Query 转换服务
负责 QueryBuilder 状态与 RxDB Query 之间的双向转换

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Constructors

### Constructor

```ts
new QueryConverter<T>(options?): QueryConverter<T>;
```

Defined in: [rxio-model/src/query-builder/services/query-converter.service.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/query-converter.service.ts#L33)

#### Parameters

| Parameter  | Type                                                                           | Description |
| ---------- | ------------------------------------------------------------------------------ | ----------- |
| `options?` | [`QueryConverterOptions`](/api/rxio-model/interfaces/QueryConverterOptions.md) | 转换器配置  |

#### Returns

`QueryConverter`&lt;`T`&gt;

## Methods

### fromRxDBQuery() \{#fromrxdbquery\}

```ts
fromRxDBQuery(query): QueryBuilderState<T>;
```

Defined in: [rxio-model/src/query-builder/services/query-converter.service.ts:66](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/query-converter.service.ts#L66)

将 RxDB Query 转换为 QueryBuilder 状态

#### Parameters

| Parameter | Type                                                                | Description             |
| --------- | ------------------------------------------------------------------- | ----------------------- |
| `query`   | [`RuleGroup`](/api/rxio-model/type-aliases/RuleGroup.md)&lt;`T`&gt; | RxDB RuleGroup 查询对象 |

#### Returns

[`QueryBuilderState`](/api/rxio-model/interfaces/QueryBuilderState.md)&lt;`T`&gt;

QueryBuilder 状态

#### Example

```typescript
const converter = new QueryConverter<User>();
const state = converter.fromRxDBQuery(rxdbQuery);
```

---

### toRxDBQuery() \{#torxdbquery\}

```ts
toRxDBQuery(state): RuleGroup<T>;
```

Defined in: [rxio-model/src/query-builder/services/query-converter.service.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/query-converter.service.ts#L50)

将 QueryBuilder 状态转换为 RxDB Query

#### Parameters

| Parameter | Type                                                                              | Description       |
| --------- | --------------------------------------------------------------------------------- | ----------------- |
| `state`   | [`QueryBuilderState`](/api/rxio-model/interfaces/QueryBuilderState.md)&lt;`T`&gt; | QueryBuilder 状态 |

#### Returns

[`RuleGroup`](/api/rxio-model/type-aliases/RuleGroup.md)&lt;`T`&gt;

RxDB RuleGroup 查询对象

#### Example

```typescript
const converter = new QueryConverter<User>();
const query = converter.toRxDBQuery(queryBuilderState);
// `{ combinator: 'and', rules: [...] }`
```
