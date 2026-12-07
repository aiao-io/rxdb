# RxDBCapabilityClaim

Defined in: [rxio/src/system/capability-watermark.ts:31](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/capability-watermark.ts#L31)

一次能力认领：谁（`packageSpecifier`）在这个库上启用了哪个能力（`capability`）的哪一版。

## Properties

### capability \{#capability\}

```ts
readonly capability: string;
```

Defined in: [rxio/src/system/capability-watermark.ts:33](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/capability-watermark.ts#L33)

能力名，与贡献它的插件的 `IRxDBPlugin.name` 同值

---

### packageSpecifier \{#packagespecifier\}

```ts
readonly packageSpecifier: string;
```

Defined in: [rxio/src/system/capability-watermark.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/capability-watermark.ts#L39)

包说明符，如 `@aiao/rxio-plugin-working-tree`；未认领时原样报给用户

---

### version \{#version\}

```ts
readonly version: number;
```

Defined in: [rxio/src/system/capability-watermark.ts:36](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/capability-watermark.ts#L36)

能力版本，正整数；比对由认领方自己负责（核心只管「有没有人认领」）
