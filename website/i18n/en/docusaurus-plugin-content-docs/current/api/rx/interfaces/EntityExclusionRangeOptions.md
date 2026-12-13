# EntityExclusionRangeOptions

Defined in: [packages/rx/src/entity/exclusion-constraint.ts:37](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/exclusion-constraint.ts#L37)

区间排他的一维区间：起止两列与边界。

## Properties

### bounds \{#bounds\}

```ts
bounds: '[)' | '[]';
```

Defined in: [packages/rx/src/entity/exclusion-constraint.ts:43](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/exclusion-constraint.ts#L43)

区间边界。

---

### from \{#from\}

```ts
from: string;
```

Defined in: [packages/rx/src/entity/exclusion-constraint.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/exclusion-constraint.ts#L39)

区间起点列（属性名）；值为 NULL 即该侧无界。

---

### to \{#to\}

```ts
to: string;
```

Defined in: [packages/rx/src/entity/exclusion-constraint.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/exclusion-constraint.ts#L41)

区间终点列（属性名）；值为 NULL 即该侧无界。
