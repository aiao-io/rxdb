# EntityExclusionRangeOptions

Defined in: [rxio/src/entity/exclusion-constraint.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/exclusion-constraint.ts#L37)

区间排他的一维区间：起止两列与边界。

## Properties

### bounds \{#bounds\}

```ts
bounds: '[)' | '[]';
```

Defined in: [rxio/src/entity/exclusion-constraint.ts:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/exclusion-constraint.ts#L43)

区间边界。

---

### from \{#from\}

```ts
from: string;
```

Defined in: [rxio/src/entity/exclusion-constraint.ts:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/exclusion-constraint.ts#L39)

区间起点列（属性名）；值为 NULL 即该侧无界。

---

### to \{#to\}

```ts
to: string;
```

Defined in: [rxio/src/entity/exclusion-constraint.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/exclusion-constraint.ts#L41)

区间终点列（属性名）；值为 NULL 即该侧无界。
