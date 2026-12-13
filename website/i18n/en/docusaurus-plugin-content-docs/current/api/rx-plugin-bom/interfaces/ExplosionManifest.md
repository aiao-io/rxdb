# ExplosionManifest

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:143](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L143)

展开 manifest：上下文、命中头与发生项、用到的换算率、公式信息与算法版本。

## Properties

### algorithmVersion \{#algorithmversion\}

```ts
algorithmVersion: string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:154](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L154)

---

### context \{#context\}

```ts
context: ResolutionContext;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:144](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L144)

---

### conversions \{#conversions\}

```ts
conversions: object[];
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:150](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L150)

本次用到的换算（rate 为 null 表示同量纲标准系数）。

#### from

```ts
from: string;
```

#### rate

```ts
rate: string | null;
```

#### to

```ts
to: string;
```

---

### formulaGrammarVersion \{#formulagrammarversion\}

```ts
formulaGrammarVersion: string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:153](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L153)

---

### formulaParams? \{#formulaparams\}

```ts
formulaParams?: Record<string, string>;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:152](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L152)

公式参数（调用方给过时记入，供审计）。

---

### headerIds \{#headerids\}

```ts
headerIds: string[];
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:147](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L147)

---

### occurrenceIds \{#occurrenceids\}

```ts
occurrenceIds: string[];
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:148](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L148)

---

### parentItemId \{#parentitemid\}

```ts
parentItemId: string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:145](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L145)

---

### parentRevisionId \{#parentrevisionid\}

```ts
parentRevisionId: string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:146](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L146)

---

### unresolved \{#unresolved\}

```ts
unresolved: UnresolvedAlternative[];
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:155](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L155)
