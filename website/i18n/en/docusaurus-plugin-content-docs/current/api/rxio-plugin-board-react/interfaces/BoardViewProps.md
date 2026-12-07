# BoardViewProps

Defined in: [rxio-plugin-board-react/src/board-view.tsx:17](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board-react/src/board-view.tsx#L17)

[BoardView](/api/rxio-plugin-board-react/functions/BoardView.md) 的属性。

## Properties

### onExportBackup? \{#onexportbackup\}

```ts
readonly onExportBackup?: () => void | Promise<void>;
```

Defined in: [rxio-plugin-board-react/src/board-view.tsx:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board-react/src/board-view.tsx#L21)

备份导出回调（US-537 编排由宿主接线；缺省展示占位提示）。Angular 绑定的同一输入名为 `exportBackup`。

#### Returns

`void` \| `Promise`&lt;`void`&gt;

---

### rxdb \{#rxdb\}

```ts
readonly rxdb: RxDB;
```

Defined in: [rxio-plugin-board-react/src/board-view.tsx:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board-react/src/board-view.tsx#L19)

已连接的看板 RxDB 实例（实体含 board 命名空间五实体，需历史插件）。
