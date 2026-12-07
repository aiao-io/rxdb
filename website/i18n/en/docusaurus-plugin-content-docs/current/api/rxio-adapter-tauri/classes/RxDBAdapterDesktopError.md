# RxDBAdapterDesktopError

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-error.d.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-error.d.ts#L58)

桌面适配器错误。

## Remarks

错误消息以 `[code]` 前缀开头，便于日志检索；程序分支请读 [RxDBAdapterDesktopError.code](#code)
而不是匹配文本。原始原因通过 `cause` 原样透传，不做包装或吞并（AC#4）。

## Extends

- `Error`

## Constructors

### Constructor

```ts
new RxDBAdapterDesktopError(
   code,
   detail,
   options?
): RxDBAdapterDesktopError;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-error.d.ts:74](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-error.d.ts#L74)

#### Parameters

| Parameter  | Type                                                                                                 | Description                                  |
| ---------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `code`     | [`RxDBAdapterDesktopErrorCode`](/api/rxio-adapter-tauri/type-aliases/RxDBAdapterDesktopErrorCode.md) | 稳定错误码                                   |
| `detail`   | `string`                                                                                             | 面向开发者的描述，不含错误码前缀             |
| `options?` | `ErrorOptions`                                                                                       | 标准 `ErrorOptions`，用 `cause` 携带原始错误 |

#### Returns

`RxDBAdapterDesktopError`

#### Overrides

`Error.constructor`

## Properties

### cause? \{#cause\}

```ts
cause?: unknown;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es2022.error.d.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es2022.error.d.ts#L24)

#### Inherited from

`Error.cause`

---

### code \{#code\}

```ts
readonly code: RxDBAdapterDesktopErrorCode;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-error.d.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-error.d.ts#L59)

---

### detail \{#detail\}

```ts
readonly detail: string;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-error.d.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-error.d.ts#L68)

未加 `[code]` 前缀的原始描述。

#### Remarks

跨 IPC 重建错误时传的是它而不是 `message`：传 `message` 会让前缀被再加一遍，
renderer 侧读到 `[open_failed] [open_failed] ...`。

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

`Error.message`

---

### name \{#name\}

```ts
readonly name: "RxDBAdapterDesktopError" = "RxDBAdapterDesktopError";
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-error.d.ts:60](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-error.d.ts#L60)

#### Overrides

`Error.name`

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

`Error.stack`
