# PenetrationRecord

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:109](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L109)

一次穿透记录（虚拟件不产需求行，但其第 7 步判定与换算要能在算式面板摊开）。

## Properties

### childItemId \{#childitemid\}

```ts
childItemId: string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:115](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L115)

虚拟件物料 id。

---

### childPlanned \{#childplanned\}

```ts
childPlanned: ExplosionStepValue;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:123](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L123)

换算到子头基准单位后作为 P 的值。

---

### converted \{#converted\}

```ts
converted: ExplosionStepValue;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:121](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L121)

第 6 步 D（子件库存单位）。

---

### occurrenceId \{#occurrenceid\}

```ts
occurrenceId: string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:113](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L113)

穿透边（行发生项 id）。

---

### path \{#path\}

```ts
path: string[];
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:111](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L111)

到穿透发生项的路径。

---

### revisionId \{#revisionid\}

```ts
revisionId: string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:117](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L117)

解析所得虚拟件修订 id。

---

### source \{#source\}

```ts
source: 'override' | 'revision';
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:119](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L119)

phantom 判定来源：行级覆盖 / 修订级默认。
