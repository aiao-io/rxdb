# WaSqliteModuleFactoryOptions

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:184](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L184)

传给小程序版 wa-sqlite glue 的初始化参数。

## Methods

### instantiateWasm() \{#instantiatewasm\}

```ts
instantiateWasm(imports, receiveInstance): object;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:185](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L185)

#### Parameters

| Parameter         | Type                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------ |
| `imports`         | `WebAssembly.Imports`                                                                      |
| `receiveInstance` | [`ReceiveWasmInstance`](/api/rxio-adapter-miniprogram/type-aliases/ReceiveWasmInstance.md) |

#### Returns

`object`

---

### locateFile() \{#locatefile\}

```ts
locateFile(path): string;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:186](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L186)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `path`    | `string` |

#### Returns

`string`

---

### print() \{#print\}

```ts
print(message): void;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:187](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L187)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `message` | `string` |

#### Returns

`void`

---

### printErr() \{#printerr\}

```ts
printErr(message): void;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:188](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L188)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `message` | `string` |

#### Returns

`void`
