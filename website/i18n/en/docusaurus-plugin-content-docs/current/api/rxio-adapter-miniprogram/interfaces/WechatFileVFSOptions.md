# WechatFileVFSOptions

Defined in: [rxio-adapter-miniprogram/src/wechat-file-vfs.ts:95](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/wechat-file-vfs.ts#L95)

微信文件 VFS 配置。

## Properties

### databaseName \{#databasename\}

```ts
databaseName: string;
```

Defined in: [rxio-adapter-miniprogram/src/wechat-file-vfs.ts:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/wechat-file-vfs.ts#L101)

用于清理数据库文件的名称。

---

### fileSystem? \{#filesystem\}

```ts
fileSystem?: MiniProgramFileSystemManager;
```

Defined in: [rxio-adapter-miniprogram/src/wechat-file-vfs.ts:105](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/wechat-file-vfs.ts#L105)

测试或宿主注入的文件系统。

---

### name? \{#name\}

```ts
name?: string;
```

Defined in: [rxio-adapter-miniprogram/src/wechat-file-vfs.ts:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/wechat-file-vfs.ts#L103)

VFS 名称。

---

### root? \{#root\}

```ts
root?: string;
```

Defined in: [rxio-adapter-miniprogram/src/wechat-file-vfs.ts:99](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/wechat-file-vfs.ts#L99)

数据库文件目录。

---

### wechat \{#wechat\}

```ts
wechat: MiniProgramWechatApi;
```

Defined in: [rxio-adapter-miniprogram/src/wechat-file-vfs.ts:97](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/wechat-file-vfs.ts#L97)

微信小程序全局 `wx`。
