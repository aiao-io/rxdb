---
sidebar_label: 'QueryConverter⟨T⟩'
---

# QueryConverter`<T>`

Defined in: [rxio-model/dist/query-builder/services/query-converter.service.d.ts:17](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-converter.service.d.ts#L17)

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

Defined in: [rxio-model/dist/query-builder/services/query-converter.service.d.ts:22](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-converter.service.d.ts#L22)

#### Parameters

| Parameter  | Type                                                                                   | Description |
| ---------- | -------------------------------------------------------------------------------------- | ----------- |
| `options?` | [`QueryConverterOptions`](/api/rxio-model-angular/interfaces/QueryConverterOptions.md) | 转换器配置  |

#### Returns

`QueryConverter`&lt;`T`&gt;

## Methods

### fromRxDBQuery() \{#fromrxdbquery\}

```ts
fromRxDBQuery(query): QueryBuilderState<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-converter.service.d.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-converter.service.d.ts#L49)

将 RxDB Query 转换为 QueryBuilder 状态

#### Parameters

| Parameter | Type                                                                        | Description             |
| --------- | --------------------------------------------------------------------------- | ----------------------- |
| `query`   | [`RuleGroup`](/api/rxio-model-angular/type-aliases/RuleGroup.md)&lt;`T`&gt; | RxDB RuleGroup 查询对象 |

#### Returns

[`QueryBuilderState`](/api/rxio-model-angular/interfaces/QueryBuilderState.md)&lt;`T`&gt;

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

Defined in: [rxio-model/dist/query-builder/services/query-converter.service.d.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-converter.service.d.ts#L36)

将 QueryBuilder 状态转换为 RxDB Query

#### Parameters

| Parameter | Type                                                                                      | Description       |
| --------- | ----------------------------------------------------------------------------------------- | ----------------- |
| `state`   | [`QueryBuilderState`](/api/rxio-model-angular/interfaces/QueryBuilderState.md)&lt;`T`&gt; | QueryBuilder 状态 |

#### Returns

[`RuleGroup`](/api/rxio-model-angular/type-aliases/RuleGroup.md)&lt;`T`&gt;

RxDB RuleGroup 查询对象

#### Example

```typescript
const converter = new QueryConverter<User>();
const query = converter.toRxDBQuery(queryBuilderState);
// `{ combinator: 'and', rules: [...] }`
```
