# EffectiveDomain

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:24](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L24)

有效域（US-518）：日期 × 序列 × 批次三维的积。

## Remarks

`lotCodes` 是已解析的批次集合（存储列是 JSON 数组文本，解析见 [parseLotCodes](/api/rx-plugin-bom/functions/parseLotCodes.md)）；
序列与批次的 NULL 语义见文件头。

## Properties

### effectiveFrom \{#effectivefrom\}

```ts
effectiveFrom: Date;
```

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:25](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L25)

---

### effectiveTo \{#effectiveto\}

```ts
effectiveTo: Date | null;
```

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:26](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L26)

---

### lotCodes \{#lotcodes\}

```ts
lotCodes: string[] | null;
```

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:29](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L29)

---

### unitFrom \{#unitfrom\}

```ts
unitFrom: number | null;
```

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:27](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L27)

---

### unitTo \{#unitto\}

```ts
unitTo: number | null;
```

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:28](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L28)
