# RenameOptions

Defined in: [packages/rx-plugin-storage/src/storage.helpers.ts:86](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/storage.helpers.ts#L86)

文件或目录重命名选项。

## Properties

### overwrite? \{#overwrite\}

```ts
overwrite?: boolean;
```

Defined in: [packages/rx-plugin-storage/src/storage.helpers.ts:92](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/storage.helpers.ts#L92)

是否完整替换同名目标。

文件替换保留源 metadata ID；目录替换删除目标独有文件和 metadata，不做树合并。
