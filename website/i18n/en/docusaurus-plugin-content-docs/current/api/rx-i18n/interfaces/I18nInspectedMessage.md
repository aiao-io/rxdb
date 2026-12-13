# I18nInspectedMessage

Defined in: [packages/rx-i18n/src/inspection.ts:4](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/inspection.ts#L4)

一条目录消息及其存储层。

## Properties

### active \{#active\}

```ts
readonly active: boolean;
```

Defined in: [packages/rx-i18n/src/inspection.ts:16](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/inspection.ts#L16)

此行是相同语言、命名空间及 key 的最高优先级版本。

---

### key \{#key\}

```ts
readonly key: string;
```

Defined in: [packages/rx-i18n/src/inspection.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/inspection.ts#L10)

文案 key。

---

### locale \{#locale\}

```ts
readonly locale: string;
```

Defined in: [packages/rx-i18n/src/inspection.ts:6](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/inspection.ts#L6)

规范化语言。

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [packages/rx-i18n/src/inspection.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/inspection.ts#L8)

目录命名空间。

---

### source \{#source\}

```ts
readonly source: MessageSource;
```

Defined in: [packages/rx-i18n/src/inspection.ts:14](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/inspection.ts#L14)

bundle、remote 或 db 存储层。

---

### value \{#value\}

```ts
readonly value: string;
```

Defined in: [packages/rx-i18n/src/inspection.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/inspection.ts#L12)

ICU 源文案。
