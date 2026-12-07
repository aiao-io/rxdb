# TaroCompilerOptions

Defined in: [index.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/index.ts#L21)

**`Experimental`**

Taro 的编译器配置（对象写法）。

## Indexable

```ts
[key: string]: unknown
```

**`Experimental`**

## Properties

### type \{#type\}

```ts
readonly type: string;
```

Defined in: [index.ts:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/index.ts#L24)

**`Experimental`**

编译器类型；本插件只接受 `'vite'`。

---

### vitePlugins? \{#viteplugins\}

```ts
readonly vitePlugins?: readonly unknown[];
```

Defined in: [index.ts:26](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/index.ts#L26)

**`Experimental`**

追加给 vite 的插件；Taro 只认数组。
