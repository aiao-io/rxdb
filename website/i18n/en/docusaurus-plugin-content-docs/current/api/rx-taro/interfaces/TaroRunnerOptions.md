# TaroRunnerOptions

Defined in: [index.ts:34](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/index.ts#L34)

**`Experimental`**

`modifyRunnerOpts` 拿到的整份项目配置；本插件只读写 `compiler`。

## Indexable

```ts
[key: string]: unknown
```

**`Experimental`**

## Properties

### compiler? \{#compiler\}

```ts
compiler?: string | TaroCompilerOptions;
```

Defined in: [index.ts:37](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/index.ts#L37)

**`Experimental`**

编译器：字符串、对象写法，或缺省（Taro 按 webpack5 处理）。
