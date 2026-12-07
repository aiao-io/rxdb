# I18nInspection

Defined in: [inspection.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/inspection.ts#L34)

脱离运行时可变状态、可直接序列化的检视快照。

## Properties

### availableLocales \{#availablelocales\}

```ts
readonly availableLocales: readonly string[];
```

Defined in: [inspection.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/inspection.ts#L38)

已有目录的语言。

---

### locale \{#locale\}

```ts
readonly locale: string;
```

Defined in: [inspection.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/inspection.ts#L36)

当前生效语言。

---

### messages \{#messages\}

```ts
readonly messages: readonly I18nInspectedMessage[];
```

Defined in: [inspection.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/inspection.ts#L40)

包含被覆盖版本的全部目录行。

---

### missingMessages \{#missingmessages\}

```ts
readonly missingMessages: readonly I18nInspectedMissingMessage[];
```

Defined in: [inspection.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/inspection.ts#L42)

已排队诊断写入完成后的缺失 key。
