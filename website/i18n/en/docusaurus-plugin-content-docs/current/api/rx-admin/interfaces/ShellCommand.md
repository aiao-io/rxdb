# ShellCommand

Defined in: [rx-admin/src/shell/types.ts:67](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L67)

注册到命令面板的命令。

## Properties

### id \{#id\}

```ts
readonly id: string;
```

Defined in: [rx-admin/src/shell/types.ts:69](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L69)

唯一标识。

---

### keywords? \{#keywords\}

```ts
readonly keywords?: readonly string[];
```

Defined in: [rx-admin/src/shell/types.ts:73](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L73)

额外检索词。

---

### label \{#label\}

```ts
readonly label: string;
```

Defined in: [rx-admin/src/shell/types.ts:71](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L71)

显示文本。

---

### run \{#run\}

```ts
readonly run: () => void | Promise<void>;
```

Defined in: [rx-admin/src/shell/types.ts:75](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L75)

执行。

#### Returns

`void` \| `Promise`&lt;`void`&gt;
