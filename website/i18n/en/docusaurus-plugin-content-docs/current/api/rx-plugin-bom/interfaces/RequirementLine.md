# RequirementLine

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:127](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/explosion.ts#L127)

一条需求行（非虚拟件的向上取整结果；虚拟件不产出需求行）。

## Properties

### itemId \{#itemid\}

```ts
itemId: string;
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:131](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/explosion.ts#L131)

子件物料 id。

---

### path \{#path\}

```ts
path: string[];
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:129](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/explosion.ts#L129)

行发生项 id 序列（根→本节点）。

---

### qty \{#qty\}

```ts
qty: string;
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:135](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/explosion.ts#L135)

向上取整后的需求（规范十进制串）。

---

### revisionId \{#revisionid\}

```ts
revisionId: string | null;
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:133](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/explosion.ts#L133)

解析所得子件修订 id（评估日前无已发布修订时为 null）。

---

### steps \{#steps\}

```ts
steps: ExplosionSteps;
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:139](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/explosion.ts#L139)

七步中间值（算式面板展示输入）。

---

### uom \{#uom\}

```ts
uom: string;
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:137](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/explosion.ts#L137)

子件库存单位。
