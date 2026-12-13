# MessageEntry

Defined in: [packages/rx-i18n/src/entities.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L50)

本地持久覆盖行，永不被远端目录清理。

## Constructors

### Constructor

```ts
new MessageEntry(): MessageEntry;
```

#### Returns

`MessageEntry`

## Properties

### id \{#id\}

```ts
id: string;
```

Defined in: [packages/rx-i18n/src/entities.ts:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L52)

locale、namespace、key 的确定性 JSON 编码。

---

### key \{#key\}

```ts
key: string;
```

Defined in: [packages/rx-i18n/src/entities.ts:58](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L58)

文案键。

---

### locale \{#locale\}

```ts
locale: string;
```

Defined in: [packages/rx-i18n/src/entities.ts:54](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L54)

规范化语言。

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [packages/rx-i18n/src/entities.ts:56](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L56)

命名空间。

---

### source \{#source\}

```ts
source: MessageSource;
```

Defined in: [packages/rx-i18n/src/entities.ts:62](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L62)

本地覆盖的来源标记。

---

### updatedAt \{#updatedat\}

```ts
updatedAt: Date;
```

Defined in: [packages/rx-i18n/src/entities.ts:64](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L64)

最近更新时间。

---

### value \{#value\}

```ts
value: string;
```

Defined in: [packages/rx-i18n/src/entities.ts:60](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L60)

ICU 源文案。
