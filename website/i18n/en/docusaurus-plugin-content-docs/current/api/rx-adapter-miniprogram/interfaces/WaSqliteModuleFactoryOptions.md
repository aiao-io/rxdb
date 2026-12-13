# WaSqliteModuleFactoryOptions

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:184](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L184)

传给小程序版 wa-sqlite glue 的初始化参数。

## Methods

### instantiateWasm() \{#instantiatewasm\}

```ts
instantiateWasm(imports, receiveInstance): object;
```

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:185](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L185)

#### Parameters

| Parameter         | Type                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `imports`         | `WebAssembly.Imports`                                                                    |
| `receiveInstance` | [`ReceiveWasmInstance`](/api/rx-adapter-miniprogram/type-aliases/ReceiveWasmInstance.md) |

#### Returns

`object`

---

### locateFile() \{#locatefile\}

```ts
locateFile(path): string;
```

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:186](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L186)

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

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:187](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L187)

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

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:188](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L188)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `message` | `string` |

#### Returns

`void`
