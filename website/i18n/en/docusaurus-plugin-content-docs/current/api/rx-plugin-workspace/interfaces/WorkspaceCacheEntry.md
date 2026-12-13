# WorkspaceCacheEntry

Defined in: [rx-plugin-workspace/src/RxDBPluginWorkspace.ts:150](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-workspace/src/RxDBPluginWorkspace.ts#L150)

RxDBPluginWorkspace.list 返回的草稿深快照。

## Properties

### cacheId \{#cacheid\}

```ts
cacheId: `${string}:${string}:${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rx-plugin-workspace/src/RxDBPluginWorkspace.ts:152](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-workspace/src/RxDBPluginWorkspace.ts#L152)

草稿的持久化主键。

---

### data \{#data\}

```ts
data: Record<string, unknown>;
```

Defined in: [rx-plugin-workspace/src/RxDBPluginWorkspace.ts:160](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-workspace/src/RxDBPluginWorkspace.ts#L160)

与插件内部状态无共享引用的草稿深快照。

---

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [rx-plugin-workspace/src/RxDBPluginWorkspace.ts:156](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-workspace/src/RxDBPluginWorkspace.ts#L156)

实体名。

---

### id \{#id\}

```ts
id: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rx-plugin-workspace/src/RxDBPluginWorkspace.ts:158](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-workspace/src/RxDBPluginWorkspace.ts#L158)

实体 UUID。

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rx-plugin-workspace/src/RxDBPluginWorkspace.ts:154](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-workspace/src/RxDBPluginWorkspace.ts#L154)

实体 namespace。
