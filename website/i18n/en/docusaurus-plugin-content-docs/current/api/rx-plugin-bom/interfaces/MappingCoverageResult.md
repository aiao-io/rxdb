# MappingCoverageResult

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:299](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L299)

覆盖率结果（AC#5/#6/#13/#14）。

## Properties

### covered \{#covered\}

```ts
covered: object[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:302](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L302)

已覆盖的（源行, 路径键）对。

#### lineId

```ts
lineId: string;
```

#### mappingId

```ts
mappingId: string;
```

#### pathKey

```ts
pathKey: string;
```

---

### invalid \{#invalid\}

```ts
invalid: object[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:309](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L309)

失效映射（「路径失效」，AC#13）：路径级映射失去相邻性、源行或目标行失去该侧范围成员资格（与保存同一判据，
不按生效期；含只有目标行的 `added`）；不算作任何路径的覆盖。

#### mappingId

```ts
mappingId: string;
```

#### reason

```ts
reason: string;
```

---

### scopeId \{#scopeid\}

```ts
scopeId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:300](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L300)

---

### uncovered \{#uncovered\}

```ts
uncovered: object[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:304](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L304)

未覆盖的源行与出现路径（未覆盖 ≠ removed，AC#6）。

#### lineId

```ts
lineId: string;
```

#### paths

```ts
paths: string[][];
```
