# HeaderPositionChange

Defined in: [rxio-model/src/entity-table/vtable/table-row-move.ts:30](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/vtable/table-row-move.ts#L30)

VTable `change_header_position` 事件参数中本模块用到的部分

## Properties

### movingColumnOrRow? \{#movingcolumnorrow\}

```ts
readonly movingColumnOrRow?: "row" | "column";
```

Defined in: [rxio-model/src/entity-table/vtable/table-row-move.ts:36](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/vtable/table-row-move.ts#L36)

拖动的是行还是列

---

### source \{#source\}

```ts
readonly source: object;
```

Defined in: [rxio-model/src/entity-table/vtable/table-row-move.ts:32](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/vtable/table-row-move.ts#L32)

拖动起点

#### col

```ts
readonly col: number;
```

#### row

```ts
readonly row: number;
```

---

### target \{#target\}

```ts
readonly target: object;
```

Defined in: [rxio-model/src/entity-table/vtable/table-row-move.ts:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/vtable/table-row-move.ts#L34)

放下后的位置

#### col

```ts
readonly col: number;
```

#### row

```ts
readonly row: number;
```
