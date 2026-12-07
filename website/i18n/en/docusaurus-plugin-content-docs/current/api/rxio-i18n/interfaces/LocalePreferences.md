# LocalePreferences

Defined in: [locale.ts:2](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/locale.ts#L2)

locale 回退链的唯一数据契约，供 UI 与数据翻译共用。

## Properties

### defaultLocale \{#defaultlocale\}

```ts
defaultLocale: string;
```

Defined in: [locale.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/locale.ts#L10)

调用方默认语言：UI 应用默认语言或数据实体默认内容语言。

---

### deviceLocale \{#devicelocale\}

```ts
deviceLocale: string;
```

Defined in: [locale.ts:8](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/locale.ts#L8)

宿主语言。

---

### devicePreferredLocale? \{#devicepreferredlocale\}

```ts
devicePreferredLocale?: string | null;
```

Defined in: [locale.ts:6](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/locale.ts#L6)

当前设备上用户显式选择的语言。

---

### locale? \{#locale\}

```ts
locale?: string;
```

Defined in: [locale.ts:4](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/locale.ts#L4)

显式请求语言。
