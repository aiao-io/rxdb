# I18nInspection

Defined in: [rx-i18n/src/inspection.ts:34](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-i18n/src/inspection.ts#L34)

脱离运行时可变状态、可直接序列化的检视快照。

## Properties

### availableLocales \{#availablelocales\}

```ts
readonly availableLocales: readonly string[];
```

Defined in: [rx-i18n/src/inspection.ts:38](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-i18n/src/inspection.ts#L38)

已有目录的语言。

---

### locale \{#locale\}

```ts
readonly locale: string;
```

Defined in: [rx-i18n/src/inspection.ts:36](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-i18n/src/inspection.ts#L36)

当前生效语言。

---

### messages \{#messages\}

```ts
readonly messages: readonly I18nInspectedMessage[];
```

Defined in: [rx-i18n/src/inspection.ts:40](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-i18n/src/inspection.ts#L40)

包含被覆盖版本的全部目录行。

---

### missingMessages \{#missingmessages\}

```ts
readonly missingMessages: readonly I18nInspectedMissingMessage[];
```

Defined in: [rx-i18n/src/inspection.ts:42](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-i18n/src/inspection.ts#L42)

已排队诊断写入完成后的缺失 key。
