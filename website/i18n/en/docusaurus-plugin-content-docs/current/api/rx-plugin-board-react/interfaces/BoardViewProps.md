# BoardViewProps

Defined in: [packages/rx-plugin-board-react/src/board-view.tsx:17](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-react/src/board-view.tsx#L17)

[BoardView](/api/rx-plugin-board-react/functions/BoardView.md) 的属性。

## Properties

### onExportBackup? \{#onexportbackup\}

```ts
readonly onExportBackup?: () => void | Promise<void>;
```

Defined in: [packages/rx-plugin-board-react/src/board-view.tsx:21](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-react/src/board-view.tsx#L21)

备份导出回调（US-537 编排由宿主接线；缺省展示占位提示）。Angular 绑定的同一输入名为 `exportBackup`。

#### Returns

`void` \| `Promise`&lt;`void`&gt;

---

### rx \{#rx\}

```ts
readonly rx: AiaoRx;
```

Defined in: [packages/rx-plugin-board-react/src/board-view.tsx:19](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-react/src/board-view.tsx#L19)

已连接的看板 AiaoRx 实例（实体含 board 命名空间五实体，需历史插件）。
