# MiniProgramWechatApi

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L27)

adapter 需要的微信运行时能力。

## Properties

### env \{#env\}

```ts
readonly env: object;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L28)

#### USER\_DATA\_PATH

```ts
readonly USER_DATA_PATH: string;
```

## Methods

### getFileSystemManager() \{#getfilesystemmanager\}

```ts
getFileSystemManager(): MiniProgramFileSystemManager;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:29](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L29)

#### Returns

[`MiniProgramFileSystemManager`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramFileSystemManager.md)

---

### getRandomValues()? \{#getrandomvalues\}

```ts
getRandomValues ? options : unknown;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L30)

#### Parameters

| Parameter | Type                             |
| --------- | -------------------------------- |
| `options` | `MiniProgramRandomValuesOptions` |

#### Returns

`unknown`
