# TaroRunnerOptions

Defined in: [rx-taro/src/index.ts:34](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-taro/src/index.ts#L34)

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

Defined in: [rx-taro/src/index.ts:37](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-taro/src/index.ts#L37)

**`Experimental`**

编译器：字符串、对象写法，或缺省（Taro 按 webpack5 处理）。
