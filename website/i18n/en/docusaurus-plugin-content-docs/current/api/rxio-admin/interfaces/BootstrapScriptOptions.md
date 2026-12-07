# BootstrapScriptOptions

Defined in: [bootstrap.ts:2](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/bootstrap.ts#L2)

[createBootstrapScript](/api/rxio-admin/functions/createBootstrapScript.md) 的选项。

## Properties

### darkTheme? \{#darktheme\}

```ts
readonly darkTheme?: string;
```

Defined in: [bootstrap.ts:8](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/bootstrap.ts#L8)

`system` 在深色系统下对应的主题名，缺省 `dark`。

---

### lightTheme? \{#lighttheme\}

```ts
readonly lightTheme?: string;
```

Defined in: [bootstrap.ts:6](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/bootstrap.ts#L6)

`system` 在浅色系统下对应的主题名，缺省 `light`。

---

### storageKey \{#storagekey\}

```ts
readonly storageKey: string;
```

Defined in: [bootstrap.ts:4](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/bootstrap.ts#L4)

偏好存储键，必须与外壳的 `storagePrefix` 对应（`<prefix>.preferences`）。
