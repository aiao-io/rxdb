# StoragePreviewResult

Defined in: [packages/rx-plugin-storage/src/object-url.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/object-url.ts#L9)

可显式释放的文件预览结果。

## Properties

### dispose \{#dispose\}

```ts
dispose: () => void;
```

Defined in: [packages/rx-plugin-storage/src/object-url.ts:15](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/object-url.ts#L15)

释放对象 URL；重复调用是空操作。

#### Returns

`void`

---

### type \{#type\}

```ts
type: string;
```

Defined in: [packages/rx-plugin-storage/src/object-url.ts:13](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/object-url.ts#L13)

调用方渲染预览时应使用的 MIME 类型。

---

### url \{#url\}

```ts
url: string;
```

Defined in: [packages/rx-plugin-storage/src/object-url.ts:11](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/object-url.ts#L11)

浏览器对象 URL。
