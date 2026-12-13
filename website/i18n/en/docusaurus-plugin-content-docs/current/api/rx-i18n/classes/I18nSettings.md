# I18nSettings

Defined in: [packages/rx-i18n/src/entities.ts:19](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L19)

当前设备的语言状态；不参与跨设备同步。

## Constructors

### Constructor

```ts
new I18nSettings(): I18nSettings;
```

#### Returns

`I18nSettings`

## Properties

### defaultLocale \{#defaultlocale\}

```ts
defaultLocale: string;
```

Defined in: [packages/rx-i18n/src/entities.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L27)

应用默认语言。

---

### deviceLocale \{#devicelocale\}

```ts
deviceLocale: string;
```

Defined in: [packages/rx-i18n/src/entities.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L23)

宿主探测语言。

---

### devicePreferredLocale \{#devicepreferredlocale\}

```ts
devicePreferredLocale: string | null;
```

Defined in: [packages/rx-i18n/src/entities.ts:25](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L25)

用户在本设备显式选择的语言。

---

### id \{#id\}

```ts
id: string;
```

Defined in: [packages/rx-i18n/src/entities.ts:21](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L21)

固定为 singleton。

---

### updatedAt \{#updatedat\}

```ts
updatedAt: Date;
```

Defined in: [packages/rx-i18n/src/entities.ts:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/entities.ts#L29)

单调递增的本地修订时间，供响应式查询识别偏好变更。
