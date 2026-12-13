# MiniProgramHostCapabilityNames

Defined in: [rx-adapter-miniprogram/src/mini-program.interface.ts:58](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L58)

host 能力在预检与报错里显示的名称，带平台前缀（如 `wx.getFileSystemManager`）。

## Properties

### fileSystem \{#filesystem\}

```ts
readonly fileSystem: string;
```

Defined in: [rx-adapter-miniprogram/src/mini-program.interface.ts:60](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L60)

同步文件系统入口。

---

### userDataPath \{#userdatapath\}

```ts
readonly userDataPath: string;
```

Defined in: [rx-adapter-miniprogram/src/mini-program.interface.ts:62](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L62)

用户数据目录常量。
