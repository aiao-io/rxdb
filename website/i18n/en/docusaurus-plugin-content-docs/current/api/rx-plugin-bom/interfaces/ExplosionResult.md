# ExplosionResult

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:177](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/explosion.ts#L177)

一次数量展开的结果：需求行 + 产出量 + 穿透记录 + manifest + 截断标记。

## Properties

### manifest \{#manifest\}

```ts
manifest: ExplosionManifest;
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:178](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/explosion.ts#L178)

***

### outputs \{#outputs\}

```ts
outputs: OutputLine[];
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:181](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/explosion.ts#L181)

反向物料流产出（by_product / scrap_out），不产需求行、可归集。

***

### penetrations \{#penetrations\}

```ts
penetrations: PenetrationRecord[];
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:183](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/explosion.ts#L183)

虚拟件穿透记录（不产需求行，供算式面板展示第 7 步判定与换算）。

***

### requirementLines \{#requirementlines\}

```ts
requirementLines: RequirementLine[];
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:179](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/explosion.ts#L179)

***

### truncated \{#truncated\}

```ts
truncated: 
  | {
  reason: TruncationReason;
}
  | null;
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:186](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/explosion.ts#L186)

***

### unresolved \{#unresolved\}

```ts
unresolved: UnresolvedSubstituteGroup[];
```

Defined in: [rx-plugin-bom/src/quantity/explosion.ts:185](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/explosion.ts#L185)

未裁决的替代组（manual 未给选择；消费方按 US-512 AC#8 拒绝）。
