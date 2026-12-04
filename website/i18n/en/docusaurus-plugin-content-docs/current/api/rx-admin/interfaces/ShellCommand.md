# ShellCommand

Defined in: [shell/types.ts:67](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/shell/types.ts#L67)

注册到命令面板的命令。

## Properties

### id \{#id\}

```ts
readonly id: string;
```

Defined in: [shell/types.ts:69](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/shell/types.ts#L69)

唯一标识。

---

### keywords? \{#keywords\}

```ts
readonly keywords?: readonly string[];
```

Defined in: [shell/types.ts:73](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/shell/types.ts#L73)

额外检索词。

---

### label \{#label\}

```ts
readonly label: string;
```

Defined in: [shell/types.ts:71](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/shell/types.ts#L71)

显示文本。

---

### run \{#run\}

```ts
readonly run: () => void | Promise<void>;
```

Defined in: [shell/types.ts:75](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/shell/types.ts#L75)

执行。

#### Returns

`void` \| `Promise`&lt;`void`&gt;
