# EdgeFilterOptionsWithWeight

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L41)

边过滤条件（带权重）

## Extends

- [`EdgeFilterOptions`](/api/rxio-plugin-graph/type-aliases/EdgeFilterOptions.md)

## Extended by

- [`EdgeFilterOptionsFull`](/api/rxio-plugin-graph/interfaces/EdgeFilterOptionsFull.md)

## Properties

### weight? \{#weight\}

```ts
weight?: object;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L46)

权重范围过滤

#### max?

```ts
max?: number;
```

#### min?

```ts
min?: number;
```

#### Example

```ts
{ min: 1, max: 10 }
```
