# MiniProgramWechatApi

Defined in: [rx-adapter-miniprogram/src/mini-program.interface.ts:27](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L27)

adapter 需要的微信运行时能力。

## Properties

### env \{#env\}

```ts
readonly env: object;
```

Defined in: [rx-adapter-miniprogram/src/mini-program.interface.ts:28](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L28)

#### USER\_DATA\_PATH

```ts
readonly USER_DATA_PATH: string;
```

## Methods

### getFileSystemManager() \{#getfilesystemmanager\}

```ts
getFileSystemManager(): MiniProgramFileSystemManager;
```

Defined in: [rx-adapter-miniprogram/src/mini-program.interface.ts:29](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L29)

#### Returns

[`MiniProgramFileSystemManager`](/api/rx-adapter-miniprogram/interfaces/MiniProgramFileSystemManager.md)

---

### getRandomValues()? \{#getrandomvalues\}

```ts
getRandomValues ? options : unknown;
```

Defined in: [rx-adapter-miniprogram/src/mini-program.interface.ts:30](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L30)

#### Parameters

| Parameter | Type                             |
| --------- | -------------------------------- |
| `options` | `MiniProgramRandomValuesOptions` |

#### Returns

`unknown`
