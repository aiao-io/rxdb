# UomConversionRates

Defined in: [rx-plugin-bom/src/quantity/uom.ts:39](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/uom.ts#L39)

换算率来源：行级（优先）→ 物料级；均缺失且跨量纲时拒绝。

## Properties

### direction? \{#direction\}

```ts
direction?: "reverse" | "forward";
```

Defined in: [rx-plugin-bom/src/quantity/uom.ts:45](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/uom.ts#L45)

反向使用同一单位关系时乘以换算率，缺省按声明方向相除。

---

### itemRate? \{#itemrate\}

```ts
itemRate?: string | null;
```

Defined in: [rx-plugin-bom/src/quantity/uom.ts:43](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/uom.ts#L43)

物料级换算率（同口径）。

---

### lineRate? \{#linerate\}

```ts
lineRate?: string | null;
```

Defined in: [rx-plugin-bom/src/quantity/uom.ts:41](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/uom.ts#L41)

行级换算率（1 目标单位含多少源单位，规范串）。
