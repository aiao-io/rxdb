# BoardViewComponent

Defined in: [rxio-plugin-board-angular/src/board-view.ts:196](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L196)

看板视图组件（看板 v2，GitHub Projects 风格）：页头 + 筛选条 + 列 / 卡片 + 叠加详情侧栏 +
根层菜单 / 选择器 + 模态对话框 + 带撤销的操作提示。

## Remarks

动作收进上下文菜单、就地编辑即改即存（每次改动一个可撤销事务）、一个选择器与一套筛选语法走天下。
三端只采集指针 / 键盘事件，落点、键盘目标、筛选与弹层定位都调用核心包同一份纯函数；
全部写入口经 [useBoard](/api/rxio-plugin-board-angular/functions/useBoard.md) 的领域动作（恢复中写门禁与校验在服务层复核，不靠隐藏按钮）。
样式来自 `@aiao/rxio-plugin-board/board.css`，经本包 `./board-view.css` 子路径交付（与 React / Vue 绑定同名），
宿主在全局样式中引入（如 `angular.json` 的 `styles`）。

## Implements

- `OnInit`
- `OnDestroy`

## Constructors

### Constructor

```ts
new BoardViewComponent(): BoardViewComponent;
```

#### Returns

`BoardViewComponent`

## Properties

### activeSuggestion \{#activesuggestion\}

```ts
protected readonly activeSuggestion: WritableSignal<number>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:279](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L279)

---

### activeSuggestionId \{#activesuggestionid\}

```ts
protected readonly activeSuggestionId: Signal<string | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:352](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L352)

---

### addColumnTitle \{#addcolumntitle\}

```ts
protected readonly addColumnTitle: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:260](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L260)

---

### addingColumn \{#addingcolumn\}

```ts
protected readonly addingColumn: WritableSignal<boolean>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:259](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L259)

---

### addTaskColumnId \{#addtaskcolumnid\}

```ts
protected readonly addTaskColumnId: WritableSignal<`${string}-${string}-${string}-${string}-${string}` | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:256](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L256)

---

### addTaskTitle \{#addtasktitle\}

```ts
protected readonly addTaskTitle: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:257](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L257)

---

### board \{#board\}

```ts
protected readonly board: WritableSignal<UseBoardReturn | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:220](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L220)

---

### boardArea \{#boardarea\}

```ts
protected readonly boardArea: Signal<ElementRef<HTMLElement> | undefined>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:221](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L221)

---

### boardComposerTitle \{#boardcomposertitle\}

```ts
protected readonly boardComposerTitle: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:261](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L261)

---

### boardDescriptionDraft \{#boarddescriptiondraft\}

```ts
protected readonly boardDescriptionDraft: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:251](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L251)

---

### boardTitleDraft \{#boardtitledraft\}

```ts
protected readonly boardTitleDraft: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:249](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L249)

---

### canCreateLabelFromPicker \{#cancreatelabelfrompicker\}

```ts
protected readonly canCreateLabelFromPicker: Signal<boolean>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:387](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L387)

---

### columnTitleDraft \{#columntitledraft\}

```ts
protected readonly columnTitleDraft: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:253](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L253)

---

### creatingTask \{#creatingtask\}

```ts
protected readonly creatingTask: WritableSignal<boolean>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:258](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L258)

---

### detailBase \{#detailbase\}

```ts
protected readonly detailBase: WritableSignal<TaskDraftSnapshot | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:267](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L267)

---

### detailDescription \{#detaildescription\}

```ts
protected readonly detailDescription: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:269](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L269)

---

### detailDescriptionId \{#detaildescriptionid\}

```ts
protected readonly detailDescriptionId: string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:230](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L230)

---

### detailDueId \{#detaildueid\}

```ts
protected readonly detailDueId: string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:231](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L231)

---

### detailLabels \{#detaillabels\}

```ts
protected readonly detailLabels: Signal<BoardLabel[]>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:365](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L365)

---

### detailStatus \{#detailstatus\}

```ts
protected readonly detailStatus: WritableSignal<string | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:270](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L270)

---

### detailTaskId \{#detailtaskid\}

```ts
protected readonly detailTaskId: WritableSignal<`${string}-${string}-${string}-${string}-${string}` | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:266](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L266)

---

### detailTitle \{#detailtitle\}

```ts
protected readonly detailTitle: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:268](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L268)

---

### dialog \{#dialog\}

```ts
protected readonly dialog: WritableSignal<DialogState | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:226](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L226)

---

### dialogTitleId \{#dialogtitleid\}

```ts
protected readonly dialogTitleId: string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:229](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L229)

---

### dragging \{#dragging\}

```ts
protected readonly dragging: WritableSignal<
  | {
  id: string;
  kind: "column" | "task";
}
  | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:239](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L239)

---

### dropTarget \{#droptarget\}

```ts
protected readonly dropTarget: WritableSignal<
  | {
  columnId: `${string}-${string}-${string}-${string}-${string}`;
  kind: "task";
  mode: "before" | "after";
  taskId: `${string}-${string}-${string}-${string}-${string}`;
}
  | {
  columnId: `${string}-${string}-${string}-${string}-${string}`;
  kind: "task-end";
}
  | {
  columnId: `${string}-${string}-${string}-${string}-${string}`;
  kind: "column";
  mode: "before" | "after";
}
  | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:240](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L240)

---

### editingBoardDescription \{#editingboarddescription\}

```ts
protected readonly editingBoardDescription: WritableSignal<boolean>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:250](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L250)

---

### editingBoardTitle \{#editingboardtitle\}

```ts
protected readonly editingBoardTitle: WritableSignal<boolean>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:248](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L248)

---

### editingColumnId \{#editingcolumnid\}

```ts
protected readonly editingColumnId: WritableSignal<`${string}-${string}-${string}-${string}-${string}` | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:252](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L252)

---

### editingTaskId \{#editingtaskid\}

```ts
protected readonly editingTaskId: WritableSignal<`${string}-${string}-${string}-${string}-${string}` | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:254](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L254)

---

### exportBackup \{#exportbackup\}

```ts
readonly exportBackup: InputSignal<(() => void | Promise<void>) | undefined>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:406](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L406)

备份导出回调（US-537 编排由宿主接线；缺省展示占位提示）。
与 React / Vue 的 `onExportBackup` 是同一个回调：名字随各框架的属性绑定习惯（US-539 技术笔记允许的端差异）。

---

### filter \{#filter\}

```ts
protected readonly filter: Signal<BoardFilter>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:306](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L306)

---

### filterActive \{#filteractive\}

```ts
protected readonly filterActive: Signal<boolean>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:307](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L307)

---

### filterFocused \{#filterfocused\}

```ts
protected readonly filterFocused: WritableSignal<boolean>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:278](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L278)

---

### filterQuery \{#filterquery\}

```ts
protected readonly filterQuery: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:277](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L277)

---

### focusedTaskId \{#focusedtaskid\}

```ts
protected readonly focusedTaskId: WritableSignal<`${string}-${string}-${string}-${string}-${string}` | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:282](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L282)

---

### labelColors \{#labelcolors\}

```ts
protected readonly labelColors: readonly object[] = BOARD_LABEL_COLORS;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:232](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L232)

---

### labelEditor \{#labeleditor\}

```ts
protected readonly labelEditor: WritableSignal<LabelEditorState | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:262](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L262)

---

### notice \{#notice\}

```ts
protected readonly notice: WritableSignal<string | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:223](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L223)

---

### pickerActive \{#pickeractive\}

```ts
protected readonly pickerActive: WritableSignal<number>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:274](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L274)

---

### pickerOptions \{#pickeroptions\}

```ts
protected readonly pickerOptions: Signal<readonly PickerOption[]>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:372](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L372)

---

### pickerQuery \{#pickerquery\}

```ts
protected readonly pickerQuery: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:273](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L273)

---

### popover \{#popover\}

```ts
protected readonly popover: WritableSignal<PopoverState | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:225](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L225)

---

### rovingTaskId \{#rovingtaskid\}

```ts
protected readonly rovingTaskId: Signal<`${string}-${string}-${string}-${string}-${string}`>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:359](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L359)

漫游 tabindex：上次聚焦的可见卡片，否则第一张可见卡片。

---

### rxdb \{#rxdb\}

```ts
readonly rxdb: InputSignal<RxDB>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:401](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L401)

已连接的看板 RxDB 实例（实体含 board 命名空间五实体，需历史插件）。

---

### searchErrorText \{#searcherrortext\}

```ts
protected readonly searchErrorText: WritableSignal<string | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:289](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L289)

---

### searchHasMore \{#searchhasmore\}

```ts
protected readonly searchHasMore: WritableSignal<boolean>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:288](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L288)

---

### searchHighlightId \{#searchhighlightid\}

```ts
protected readonly searchHighlightId: WritableSignal<`${string}-${string}-${string}-${string}-${string}` | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:290](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L290)

---

### searchQuery \{#searchquery\}

```ts
protected readonly searchQuery: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:285](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L285)

---

### searchResults \{#searchresults\}

```ts
protected readonly searchResults: WritableSignal<readonly SearchResult[]>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:287](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L287)

---

### searchState \{#searchstate\}

```ts
protected readonly searchState: WritableSignal<"error" | "loading" | "idle" | "success" | "empty">;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:286](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L286)

---

### shortcutGroups \{#shortcutgroups\}

```ts
protected readonly shortcutGroups: readonly [{
  items: readonly [{
     keys: readonly ["↑", "↓", "←", "→"];
     labelKey: "view.shortcuts.item.moveBetweenCards";
   }, {
     keys: readonly ["Home", "End"];
     labelKey: "view.shortcuts.item.firstLastCard";
   }, {
     keys: readonly ["/"];
     labelKey: "view.shortcuts.item.focusFilter";
   }, {
     keys: readonly ["⌘/Ctrl", "K"];
     labelKey: "view.shortcuts.item.searchTasks";
   }, {
     keys: readonly ["?"];
     labelKey: "view.shortcuts.item.showShortcuts";
  }];
  titleKey: "view.shortcuts.group.navigation";
}, {
  items: readonly [{
     keys: readonly ["Enter"];
     labelKey: "view.shortcuts.item.openDetail";
   }, {
     keys: readonly ["F2"];
     labelKey: "view.shortcuts.item.editTitle";
   }, {
     keys: readonly ["⌥", "↑", "↓"];
     labelKey: "view.shortcuts.item.moveUpDown";
   }, {
     keys: readonly ["⌥", "←", "→"];
     labelKey: "view.shortcuts.item.moveAdjacent";
   }, {
     keys: readonly ["Del"];
     labelKey: "view.shortcuts.item.delete";
   }, {
     keys: readonly ["⇧", "F10"];
     labelKey: "view.shortcuts.item.moreActions";
  }];
  titleKey: "view.shortcuts.group.cards";
}, {
  items: readonly [{
     keys: readonly ["⌘/Ctrl", "Z"];
     labelKey: "view.shortcuts.item.undo";
   }, {
     keys: readonly ["⇧", "⌘/Ctrl", "Z"];
     labelKey: "view.shortcuts.item.redo";
   }, {
     keys: readonly ["Esc"];
     labelKey: "view.shortcuts.item.closeEsc";
  }];
  titleKey: "view.shortcuts.group.editing";
}] = SHORTCUT_GROUPS;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:233](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L233)

---

### sortingColumnId \{#sortingcolumnid\}

```ts
protected readonly sortingColumnId: WritableSignal<`${string}-${string}-${string}-${string}-${string}` | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:263](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L263)

---

### suggestionListId \{#suggestionlistid\}

```ts
protected readonly suggestionListId: string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:228](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L228)

---

### suggestions \{#suggestions\}

```ts
protected readonly suggestions: Signal<BoardFilterSuggestion[]>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:339](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L339)

---

### suggestionsOpen \{#suggestionsopen\}

```ts
protected readonly suggestionsOpen: Signal<boolean>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:348](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L348)

---

### t \{#t\}

```ts
protected readonly t: (key, params?) => string = boardT;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:236](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L236)

看板文案翻译（board 命名空间；测试 vi.mock `./board-i18n.js` 注入固定语言运行时）。

绑定 board 命名空间的翻译函数：组件与模板直接用 `boardT('key')` / `boardT('key', { title })`。

#### Parameters

| Parameter | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Description                                                                                   |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `key`     | \| `"common.cancel"` \| `"common.save"` \| `"common.edit"` \| `"common.delete"` \| `"common.close"` \| `"common.newBoard"` \| `"common.keyboardShortcuts"` \| `"common.deleteTask"` \| `"common.confirmDelete"` \| `"shell.startup.ariaLabel"` \| `"shell.startup.eyebrow"` \| `"shell.startup.heading"` \| `"shell.startup.hint"` \| `"shell.startup.emptyTitle"` \| `"shell.startup.emptyDesc"` \| `"shell.startup.seedTitle"` \| `"shell.startup.seedDesc"` \| `"shell.startup.restoreTitle"` \| `"shell.startup.restoreDesc"` \| `"shell.startup.fileLabel"` \| `"shell.loading"` \| `"shell.restoring.status"` \| `"shell.restoring.switching"` \| `"shell.bar.brand"` \| `"shell.bar.resetDemo"` \| `"shell.bar.restore"` \| `"shell.bar.fileLabel"` \| `"shell.confirm.resetTitle"` \| `"shell.confirm.resetMessage"` \| `"shell.confirm.resetLabel"` \| `"shell.confirm.restoreTitle"` \| `"shell.confirm.restoreMessage"` \| `"shell.confirm.restoreLabel"` \| `"shell.error.busy"` \| `"shell.error.prefixed"` \| `"shell.error.readBackFailed"` \| `"shell.error.cleanupFailed"` \| `"shell.error.targetGone"` \| `"shell.error.newBoardCleanupFailed"` \| `"shell.error.adapterUnsupported"` \| `"shell.error.disconnectFailed"` \| `"shell.error.restoreDisconnectFailed"` \| `"shell.error.noOpenBoard"` \| `"shell.error.noSeed"` \| `"shell.error.seedOnlyNew"` \| `"view.header.selectBoard"` \| `"view.header.boardTitle"` \| `"view.header.renameBoard"` \| `"view.header.boardDescription"` \| `"view.header.editDescription"` \| `"view.header.addDescription"` \| `"view.header.restoring"` \| `"view.header.search"` \| `"view.header.searchTitle"` \| `"view.header.labels"` \| `"view.header.boardMenu"` \| `"view.boardMenu.exportBackup"` \| `"view.boardMenu.deleteBoard"` \| `"view.undo.label"` \| `"view.undo.title"` \| `"view.redo.label"` \| `"view.redo.title"` \| `"view.toolbar.filter"` \| `"view.toolbar.filterPlaceholder"` \| `"view.toolbar.suggestions"` \| `"view.toolbar.clearFilter"` \| `"view.toolbar.count"` \| `"view.banner.loading"` \| `"view.banner.readError"` \| `"view.banner.retry"` \| `"view.banner.restoring"` \| `"view.banner.closeNotice"` \| `"view.column.ariaLabel"` \| `"view.column.titleEditor"` \| `"view.column.overdue"` \| `"view.column.menu"` \| `"view.column.addTask"` \| `"view.column.empty.filtered"` \| `"view.column.empty.plain"` \| `"view.column.newTitle"` \| `"view.column.namePlaceholder"` \| `"view.column.add"` \| `"view.column.count"` \| `"view.column.countFiltered"` \| `"view.columnMenu.group"` \| `"view.columnMenu.rename"` \| `"view.columnMenu.delete"` \| `"view.columnMenu.sortGroup"` \| `"view.columnMenu.sortGroupLabel"` \| `"view.columnMenu.sortDue"` \| `"view.columnMenu.sortTitle"` \| `"view.columnMenu.position"` \| `"view.columnMenu.moveLeft"` \| `"view.columnMenu.leftmost"` \| `"view.columnMenu.moveRight"` \| `"view.columnMenu.rightmost"` \| `"view.task.ariaLabel"` \| `"view.task.titleEditor"` \| `"view.task.saveTitle"` \| `"view.task.menu"` \| `"view.task.filterByLabel"` \| `"view.task.newTitle"` \| `"view.task.createPlaceholder"` \| `"view.task.add"` \| `"view.task.addTask"` \| `"view.taskMenu.open"` \| `"view.taskMenu.editTitle"` \| `"view.taskMenu.moveToColumn"` \| `"view.taskMenu.moveUp"` \| `"view.taskMenu.moveDown"` \| `"view.detail.ariaLabel"` \| `"view.detail.statusSaved"` \| `"view.detail.statusSaving"` \| `"view.detail.close"` \| `"view.detail.title"` \| `"view.detail.description"` \| `"view.detail.descriptionPlaceholder"` \| `"view.detail.saveHint"` \| `"view.detail.fields"` \| `"view.detail.column"` \| `"view.detail.labels"` \| `"view.detail.noLabels"` \| `"view.detail.due"` \| `"view.detail.clearDue"` \| `"view.picker.chooseLabels"` \| `"view.picker.moveToColumn"` \| `"view.picker.filter"` \| `"view.picker.empty"` \| `"view.picker.createLabel"` \| `"view.dialog.confirmTaskDelete"` \| `"view.dialog.confirmTaskImpact"` \| `"view.dialog.confirmColumnDelete"` \| `"view.dialog.confirmColumnImpact1"` \| `"view.dialog.confirmColumnImpact2"` \| `"view.dialog.confirmBoardDelete"` \| `"view.dialog.confirmBoardImpact"` \| `"view.dialog.deleteUndoHint"` \| `"view.dialog.deleteLabelTitle"` \| `"view.dialog.confirmLabelDelete"` \| `"view.dialog.labelImpact"` \| `"view.dialog.boardName"` \| `"view.dialog.boardNamePlaceholder"` \| `"view.dialog.create"` \| `"view.dialog.labelsTitle"` \| `"view.dialog.newLabelTitle"` \| `"view.dialog.editLabelTitle"` \| `"view.dialog.labelPreview"` \| `"view.dialog.name"` \| `"view.dialog.color"` \| `"view.dialog.customColor"` \| `"view.dialog.customColorLabel"` \| `"view.dialog.noLabels"` \| `"view.dialog.editLabel"` \| `"view.dialog.deleteLabel"` \| `"view.label.color.gray"` \| `"view.label.color.blue"` \| `"view.label.color.green"` \| `"view.label.color.yellow"` \| `"view.label.color.orange"` \| `"view.label.color.red"` \| `"view.label.color.pink"` \| `"view.label.color.purple"` \| `"view.search.title"` \| `"view.search.placeholder"` \| `"view.search.unavailablePlugin"` \| `"view.search.unavailableAdapter"` \| `"view.search.queryFailed"` \| `"view.search.loading"` \| `"view.search.empty"` \| `"view.search.more"` \| `"view.shortcuts.group.navigation"` \| `"view.shortcuts.group.cards"` \| `"view.shortcuts.group.editing"` \| `"view.shortcuts.item.moveBetweenCards"` \| `"view.shortcuts.item.firstLastCard"` \| `"view.shortcuts.item.focusFilter"` \| `"view.shortcuts.item.searchTasks"` \| `"view.shortcuts.item.showShortcuts"` \| `"view.shortcuts.item.openDetail"` \| `"view.shortcuts.item.editTitle"` \| `"view.shortcuts.item.moveUpDown"` \| `"view.shortcuts.item.moveAdjacent"` \| `"view.shortcuts.item.delete"` \| `"view.shortcuts.item.moreActions"` \| `"view.shortcuts.item.undo"` \| `"view.shortcuts.item.redo"` \| `"view.shortcuts.item.closeEsc"` \| `"view.toast.backupGenerated"` \| `"view.toast.backupHosted"` \| `"view.toast.movedToColumn"` \| `"view.toast.deletedTask"` \| `"view.toast.deletedColumn"` \| `"view.toast.deletedBoard"` \| `"view.toast.deletedLabel"` \| `"view.toast.sortedBy"` \| `"view.toast.sortedNoChange"` \| `"view.due.overdue"` \| `"view.due.today"` \| `"view.empty.noBoards"` \| `"view.empty.selectBoard"` \| `"view.empty.description"` | 看板文案目录键（[BoardMessageKey](/api/rxio-plugin-board/type-aliases/BoardMessageKey.md)）。 |
| `params?` | `Record`&lt;`string`, `unknown`&gt;                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | ICU 参数（如 `{ title }`、`{ count }`）。                                                     |

#### Returns

`string`

当前语言下的纯文本文案。

#### Remarks

`createBoardI18n` 建的运行时默认命名空间是 app，直接 `boardI18n.t('key')` 会渲染键本身；
这里固定传 [BOARD\_I18N\_NAMESPACE](/api/rxio-plugin-board/variables/BOARD_I18N_NAMESPACE.md)。

---

### taskMap \{#taskmap\}

```ts
protected readonly taskMap: Signal<Map<`${string}-${string}-${string}-${string}-${string}`, Task[]>>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:297](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L297)

---

### taskTitleDraft \{#tasktitledraft\}

```ts
protected readonly taskTitleDraft: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:255](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L255)

---

### toast \{#toast\}

```ts
protected readonly toast: WritableSignal<
  | {
  message: string;
  undoable: boolean;
}
  | null>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:224](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L224)

---

### today \{#today\}

```ts
protected readonly today: WritableSignal<string>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:222](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L222)

---

### visibleCount \{#visiblecount\}

```ts
protected readonly visibleCount: Signal<number>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:335](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L335)

---

### visibleTaskMap \{#visibletaskmap\}

```ts
protected readonly visibleTaskMap: Signal<Map<`${string}-${string}-${string}-${string}-${string}`, readonly Task[]>>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:309](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L309)

---

### writeLocked \{#writelocked\}

```ts
protected readonly writeLocked: Signal<boolean>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:292](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L292)

## Accessors

### boardRef \{#boardref\}

#### Get Signature

```ts
get protected boardRef(): UseBoardReturn;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:394](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L394)

##### Returns

[`UseBoardReturn`](/api/rxio-plugin-board-angular/interfaces/UseBoardReturn.md)

## Methods

### applySuggestion() \{#applysuggestion\}

```ts
protected applySuggestion(query): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:698](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L698)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `query`   | `string` |

#### Returns

`void`

---

### cancelAddColumn() \{#canceladdcolumn\}

```ts
protected cancelAddColumn(event?): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:796](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L796)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event?`  | `Event` |

#### Returns

`void`

---

### cancelAddTask() \{#canceladdtask\}

```ts
protected cancelAddTask(event?): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:808](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L808)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event?`  | `Event` |

#### Returns

`void`

---

### cancelBoardTitle() \{#cancelboardtitle\}

```ts
protected cancelBoardTitle(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:592](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L592)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event`   | `Event` |

#### Returns

`void`

---

### cancelColumnTitle() \{#cancelcolumntitle\}

```ts
protected cancelColumnTitle(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:736](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L736)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event`   | `Event` |

#### Returns

`void`

---

### cancelLabelEditor() \{#cancellabeleditor\}

```ts
protected cancelLabelEditor(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1088](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1088)

#### Returns

`void`

---

### cancelTaskTitle() \{#canceltasktitle\}

```ts
protected cancelTaskTitle(event?): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:851](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L851)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event?`  | `Event` |

#### Returns

`void`

---

### canMoveTask() \{#canmovetask\}

```ts
protected canMoveTask(task, direction): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:548](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L548)

#### Parameters

| Parameter   | Type                                                                              |
| ----------- | --------------------------------------------------------------------------------- |
| `task`      | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md)                       |
| `direction` | [`BoardMoveDirection`](/api/rxio-plugin-board/type-aliases/BoardMoveDirection.md) |

#### Returns

`boolean`

---

### choosePickerOption() \{#choosepickeroption\}

```ts
protected choosePickerOption(optionId): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:982](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L982)

#### Parameters

| Parameter  | Type                                                      |
| ---------- | --------------------------------------------------------- |
| `optionId` | `` `${string}-${string}-${string}-${string}-${string}` `` |

#### Returns

`Promise`&lt;`void`&gt;

---

### clearDragFeedback() \{#cleardragfeedback\}

```ts
protected clearDragFeedback(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1174](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1174)

#### Returns

`void`

---

### clearFilter() \{#clearfilter\}

```ts
protected clearFilter(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:703](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L703)

#### Returns

`void`

---

### closeDetail() \{#closedetail\}

```ts
protected closeDetail(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:900](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L900)

#### Returns

`void`

---

### closeDialog() \{#closedialog\}

```ts
protected closeDialog(restoreFocus?): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1023](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1023)

#### Parameters

| Parameter       | Type      | Default value |
| --------------- | --------- | ------------- |
| `restoreFocus?` | `boolean` | `true`        |

#### Returns

`void`

---

### closePopover() \{#closepopover\}

```ts
protected closePopover(restoreFocus?): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1283](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1283)

#### Parameters

| Parameter       | Type      | Default value |
| --------------- | --------- | ------------- |
| `restoreFocus?` | `boolean` | `true`        |

#### Returns

`void`

---

### columnById() \{#columnbyid\}

```ts
protected columnById(columnId): Column | undefined;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:495](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L495)

#### Parameters

| Parameter  | Type                                                                |
| ---------- | ------------------------------------------------------------------- |
| `columnId` | `` `${string}-${string}-${string}-${string}-${string}` `` \| `null` |

#### Returns

[`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) \| `undefined`

---

### columnTitleOf() \{#columntitleof\}

```ts
protected columnTitleOf(columnId): string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:507](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L507)

#### Parameters

| Parameter  | Type                                                                |
| ---------- | ------------------------------------------------------------------- |
| `columnId` | `` `${string}-${string}-${string}-${string}-${string}` `` \| `null` |

#### Returns

`string`

---

### commitAddColumn() \{#commitaddcolumn\}

```ts
protected commitAddColumn(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:787](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L787)

#### Returns

`Promise`&lt;`void`&gt;

---

### commitAddTask() \{#commitaddtask\}

```ts
protected commitAddTask(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:816](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L816)

列底建任务（GitHub 同款）：回车即建，输入框保持打开以便连续录入。

#### Returns

`Promise`&lt;`void`&gt;

---

### commitBoardDescription() \{#commitboarddescription\}

```ts
protected commitBoardDescription(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:603](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L603)

#### Returns

`Promise`&lt;`void`&gt;

---

### commitBoardTitle() \{#commitboardtitle\}

```ts
protected commitBoardTitle(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:582](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L582)

#### Returns

`Promise`&lt;`void`&gt;

---

### commitColumnTitle() \{#commitcolumntitle\}

```ts
protected commitColumnTitle(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:726](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L726)

#### Returns

`Promise`&lt;`void`&gt;

---

### commitDetailDescription() \{#commitdetaildescription\}

```ts
protected commitDetailDescription(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:919](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L919)

#### Returns

`Promise`&lt;`void`&gt;

---

### commitDetailDue() \{#commitdetaildue\}

```ts
protected commitDetailDue(value): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:933](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L933)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `value`   | `string` |

#### Returns

`Promise`&lt;`void`&gt;

---

### commitDetailTitle() \{#commitdetailtitle\}

```ts
protected commitDetailTitle(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:909](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L909)

#### Returns

`Promise`&lt;`void`&gt;

---

### commitTaskTitle() \{#committasktitle\}

```ts
protected commitTaskTitle(task): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:843](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L843)

#### Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `task`    | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### confirmBoardDelete() \{#confirmboarddelete\}

```ts
protected confirmBoardDelete(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:642](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L642)

#### Returns

`Promise`&lt;`void`&gt;

---

### confirmColumnDelete() \{#confirmcolumndelete\}

```ts
protected confirmColumnDelete(column): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:775](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L775)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### confirmTaskDelete() \{#confirmtaskdelete\}

```ts
protected confirmTaskDelete(task): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:871](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L871)

#### Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `task`    | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### countLabel() \{#countlabel\}

```ts
protected countLabel(column): string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:473](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L473)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`string`

---

### createLabelFromPicker() \{#createlabelfrompicker\}

```ts
protected createLabelFromPicker(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:997](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L997)

#### Returns

`Promise`&lt;`void`&gt;

---

### deleteDetailTask() \{#deletedetailtask\}

```ts
protected deleteDetailTask(event): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:954](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L954)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event`   | `Event` |

#### Returns

`Promise`&lt;`void`&gt;

---

### deleteLabel() \{#deletelabel\}

```ts
protected deleteLabel(label): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1099](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1099)

#### Parameters

| Parameter | Type                                                                    |
| --------- | ----------------------------------------------------------------------- |
| `label`   | [`BoardLabel`](/api/rxio-plugin-board-angular/interfaces/BoardLabel.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### dueStatusOf() \{#duestatusof\}

```ts
protected dueStatusOf(dueDate): DueStatus | null;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:484](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L484)

#### Parameters

| Parameter | Type               |
| --------- | ------------------ |
| `dueDate` | `string` \| `null` |

#### Returns

[`DueStatus`](/api/rxio-plugin-board/type-aliases/DueStatus.md) \| `null`

---

### dueText() \{#duetext\}

```ts
protected dueText(dueDate): string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:488](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L488)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `dueDate` | `string` |

#### Returns

`string`

---

### executeConfirmedDelete() \{#executeconfirmeddelete\}

```ts
protected executeConfirmedDelete(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1038](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1038)

#### Returns

`Promise`&lt;`void`&gt;

---

### inputValue() \{#inputvalue\}

```ts
protected inputValue(event): string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:452](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L452)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event`   | `Event` |

#### Returns

`string`

---

### isColumnDropAfter() \{#iscolumndropafter\}

```ts
protected isColumnDropAfter(column): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1204](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1204)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`boolean`

---

### isColumnDropBefore() \{#iscolumndropbefore\}

```ts
protected isColumnDropBefore(column): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1199](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1199)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`boolean`

---

### isDraggingColumn() \{#isdraggingcolumn\}

```ts
protected isDraggingColumn(column): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1213](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1213)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`boolean`

---

### isDraggingTask() \{#isdraggingtask\}

```ts
protected isDraggingTask(task): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1209](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1209)

#### Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `task`    | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) |

#### Returns

`boolean`

---

### isDropAfter() \{#isdropafter\}

```ts
protected isDropAfter(task): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1184](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1184)

#### Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `task`    | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) |

#### Returns

`boolean`

---

### isDropBefore() \{#isdropbefore\}

```ts
protected isDropBefore(task): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1179](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1179)

#### Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `task`    | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) |

#### Returns

`boolean`

---

### isDropColumn() \{#isdropcolumn\}

```ts
protected isDropColumn(column): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1194](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1194)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`boolean`

---

### isDropEnd() \{#isdropend\}

```ts
protected isDropEnd(column): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1189](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1189)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`boolean`

---

### isFirstColumn() \{#isfirstcolumn\}

```ts
protected isFirstColumn(column): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:511](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L511)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`boolean`

---

### isLabelFiltered() \{#islabelfiltered\}

```ts
protected isLabelFiltered(name): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:524](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L524)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `name`    | `string` |

#### Returns

`boolean`

---

### isLastColumn() \{#islastcolumn\}

```ts
protected isLastColumn(column): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:515](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L515)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`boolean`

---

### isPopoverFor() \{#ispopoverfor\}

```ts
protected isPopoverFor(kind, targetId): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:519](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L519)

#### Parameters

| Parameter  | Type                                                      |
| ---------- | --------------------------------------------------------- |
| `kind`     | `BoardPopoverKind`                                        |
| `targetId` | `` `${string}-${string}-${string}-${string}-${string}` `` |

#### Returns

`boolean`

---

### isValidColor() \{#isvalidcolor\}

```ts
protected isValidColor(color): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:539](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L539)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `color`   | `string` |

#### Returns

`boolean`

---

### labelsOf() \{#labelsof\}

```ts
protected labelsOf(taskId): readonly BoardLabel[];
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:461](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L461)

#### Parameters

| Parameter | Type                                                      |
| --------- | --------------------------------------------------------- |
| `taskId`  | `` `${string}-${string}-${string}-${string}-${string}` `` |

#### Returns

readonly [`BoardLabel`](/api/rxio-plugin-board-angular/interfaces/BoardLabel.md)[]

---

### labelTextColor() \{#labeltextcolor\}

```ts
protected labelTextColor(color): string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:457](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L457)

标签文字色（对比度，US-539 AC#6）。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `color`   | `string` |

#### Returns

`string`

---

### moveColumnBy() \{#movecolumnby\}

```ts
protected moveColumnBy(columnId, direction): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:761](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L761)

#### Parameters

| Parameter   | Type                                                      |
| ----------- | --------------------------------------------------------- |
| `columnId`  | `` `${string}-${string}-${string}-${string}-${string}` `` |
| `direction` | `-1` \| `1`                                               |

#### Returns

`Promise`&lt;`void`&gt;

---

### moveTaskBy() \{#movetaskby\}

```ts
protected moveTaskBy(task, direction): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:864](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L864)

#### Parameters

| Parameter   | Type                                                                              |
| ----------- | --------------------------------------------------------------------------------- |
| `task`      | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md)                       |
| `direction` | [`BoardMoveDirection`](/api/rxio-plugin-board/type-aliases/BoardMoveDirection.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### ngOnDestroy() \{#ngondestroy\}

```ts
ngOnDestroy(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:436](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L436)

A callback method that performs custom clean-up, invoked immediately
before a directive, pipe, or service instance is destroyed.

#### Returns

`void`

#### Implementation of

`OnDestroy.ngOnDestroy`

---

### ngOnInit() \{#ngoninit\}

```ts
ngOnInit(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:408](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L408)

A callback method that is invoked immediately after the
default change detector has checked the directive's
data-bound properties for the first time,
and before any of the view or content children have been checked.
It is invoked only once when the directive is instantiated.

#### Returns

`void`

#### Implementation of

`OnInit.ngOnInit`

---

### onBackdropMousedown() \{#onbackdropmousedown\}

```ts
protected onBackdropMousedown(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1034](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1034)

#### Parameters

| Parameter | Type         |
| --------- | ------------ |
| `event`   | `MouseEvent` |

#### Returns

`void`

---

### onBoardDescriptionKeydown() \{#onboarddescriptionkeydown\}

```ts
protected onBoardDescriptionKeydown(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:612](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L612)

#### Parameters

| Parameter | Type            |
| --------- | --------------- |
| `event`   | `KeyboardEvent` |

#### Returns

`void`

---

### onBoardSelectionChange() \{#onboardselectionchange\}

```ts
protected onBoardSelectionChange(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:554](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L554)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event`   | `Event` |

#### Returns

`void`

---

### onCardKeydown() \{#oncardkeydown\}

```ts
protected onCardKeydown(event, task): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:877](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L877)

#### Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `event`   | `KeyboardEvent`                                             |
| `task`    | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) |

#### Returns

`void`

---

### onColumnDragOver() \{#oncolumndragover\}

```ts
protected onColumnDragOver(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1139](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1139)

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `event`   | `DragEvent` |

#### Returns

`void`

---

### onColumnDragStart() \{#oncolumndragstart\}

```ts
protected onColumnDragStart(event, column): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1133](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1133)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `event`   | `DragEvent`                                                     |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`void`

---

### onColumnDrop() \{#oncolumndrop\}

```ts
protected onColumnDrop(event): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1164](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1164)

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `event`   | `DragEvent` |

#### Returns

`Promise`&lt;`void`&gt;

---

### onDetailDescriptionKeydown() \{#ondetaildescriptionkeydown\}

```ts
protected onDetailDescriptionKeydown(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:926](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L926)

#### Parameters

| Parameter | Type            |
| --------- | --------------- |
| `event`   | `KeyboardEvent` |

#### Returns

`void`

---

### onExportBackup() \{#onexportbackup\}

```ts
protected onExportBackup(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:629](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L629)

#### Returns

`Promise`&lt;`void`&gt;

---

### onFilterInput() \{#onfilterinput\}

```ts
protected onFilterInput(value): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:666](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L666)

输入即筛；补全默认高亮第一项，回车直接采纳（GitHub 筛选条同款）。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `value`   | `string` |

#### Returns

`void`

---

### onFilterKeydown() \{#onfilterkeydown\}

```ts
protected onFilterKeydown(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:672](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L672)

#### Parameters

| Parameter | Type            |
| --------- | --------------- |
| `event`   | `KeyboardEvent` |

#### Returns

`void`

---

### onPickerInput() \{#onpickerinput\}

```ts
protected onPickerInput(value): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:962](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L962)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `value`   | `string` |

#### Returns

`void`

---

### onPickerKeydown() \{#onpickerkeydown\}

```ts
protected onPickerKeydown(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:967](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L967)

#### Parameters

| Parameter | Type            |
| --------- | --------------- |
| `event`   | `KeyboardEvent` |

#### Returns

`void`

---

### onPopoverKeydown() \{#onpopoverkeydown\}

```ts
protected onPopoverKeydown(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1006](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1006)

#### Parameters

| Parameter | Type            |
| --------- | --------------- |
| `event`   | `KeyboardEvent` |

#### Returns

`void`

---

### onSearchInput() \{#onsearchinput\}

```ts
protected onSearchInput(value): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1220](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1220)

输入变化：空查询销毁句柄退出搜索态；否则复用同一句柄。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `value`   | `string` |

#### Returns

`void`

---

### onSearchMore() \{#onsearchmore\}

```ts
protected onSearchMore(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1244](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1244)

#### Returns

`void`

---

### onSearchResultClick() \{#onsearchresultclick\}

```ts
protected onSearchResultClick(result): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1250](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1250)

点结果：关闭对话框、滚动到目标卡片、聚焦并短暂高亮（更新中不可点）。

#### Parameters

| Parameter | Type                                                                |
| --------- | ------------------------------------------------------------------- |
| `result`  | [`SearchResult`](/api/rxio-plugin-board/interfaces/SearchResult.md) |

#### Returns

`void`

---

### onTaskDragOver() \{#ontaskdragover\}

```ts
protected onTaskDragOver(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1112](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1112)

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `event`   | `DragEvent` |

#### Returns

`void`

---

### onTaskDragStart() \{#ontaskdragstart\}

```ts
protected onTaskDragStart(event, task): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1106](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1106)

#### Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `event`   | `DragEvent`                                                 |
| `task`    | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) |

#### Returns

`void`

---

### onTaskDrop() \{#ontaskdrop\}

```ts
protected onTaskDrop(event): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1151](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1151)

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `event`   | `DragEvent` |

#### Returns

`Promise`&lt;`void`&gt;

---

### openAddColumn() \{#openaddcolumn\}

```ts
protected openAddColumn(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:781](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L781)

#### Returns

`void`

---

### openAddTask() \{#openaddtask\}

```ts
protected openAddTask(columnId): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:801](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L801)

#### Parameters

| Parameter  | Type                                                      |
| ---------- | --------------------------------------------------------- |
| `columnId` | `` `${string}-${string}-${string}-${string}-${string}` `` |

#### Returns

`void`

---

### openBoardComposer() \{#openboardcomposer\}

```ts
protected openBoardComposer(event?): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:560](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L560)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event?`  | `Event` |

#### Returns

`void`

---

### openBoardMenu() \{#openboardmenu\}

```ts
protected openBoardMenu(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:620](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L620)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event`   | `Event` |

#### Returns

`void`

---

### openColumnMenu() \{#opencolumnmenu\}

```ts
protected openColumnMenu(event, column): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:715](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L715)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `event`   | `Event`                                                         |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`void`

---

### openDetail() \{#opendetail\}

```ts
protected openDetail(taskId): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:885](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L885)

#### Parameters

| Parameter | Type                                                      |
| --------- | --------------------------------------------------------- |
| `taskId`  | `` `${string}-${string}-${string}-${string}-${string}` `` |

#### Returns

`Promise`&lt;`void`&gt;

---

### openDetailColumnPicker() \{#opendetailcolumnpicker\}

```ts
protected openDetailColumnPicker(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:940](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L940)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event`   | `Event` |

#### Returns

`void`

---

### openDetailLabelPicker() \{#opendetaillabelpicker\}

```ts
protected openDetailLabelPicker(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:946](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L946)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event`   | `Event` |

#### Returns

`void`

---

### openLabels() \{#openlabels\}

```ts
protected openLabels(event?): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1014](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1014)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event?`  | `Event` |

#### Returns

`void`

---

### openMovePicker() \{#openmovepicker\}

```ts
protected openMovePicker(task): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:858](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L858)

#### Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `task`    | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) |

#### Returns

`void`

---

### openSearch() \{#opensearch\}

```ts
protected openSearch(event?): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1019](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1019)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event?`  | `Event` |

#### Returns

`void`

---

### openShortcuts() \{#openshortcuts\}

```ts
protected openShortcuts(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:624](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L624)

#### Returns

`void`

---

### openTaskMenu() \{#opentaskmenu\}

```ts
protected openTaskMenu(event, task): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:832](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L832)

#### Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `event`   | `Event`                                                     |
| `task`    | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) |

#### Returns

`void`

---

### overdueCount() \{#overduecount\}

```ts
protected overdueCount(column): number;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:480](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L480)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

`number`

---

### popoverLabel() \{#popoverlabel\}

```ts
protected popoverLabel(pop): string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:528](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L528)

#### Parameters

| Parameter | Type           |
| --------- | -------------- |
| `pop`     | `PopoverState` |

#### Returns

`string`

---

### previewColor() \{#previewcolor\}

```ts
protected previewColor(color): string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:544](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L544)

预览色：输入未完成时沿用灰色，不把非法色交给对比度计算。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `color`   | `string` |

#### Returns

`string`

---

### redo() \{#redo\}

```ts
protected redo(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:654](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L654)

#### Returns

`Promise`&lt;`void`&gt;

---

### revertDetailTitle() \{#revertdetailtitle\}

```ts
protected revertDetailTitle(event): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:915](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L915)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event`   | `Event` |

#### Returns

`void`

---

### sameColor() \{#samecolor\}

```ts
protected sameColor(a, b): boolean;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:535](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L535)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `a`       | `string` |
| `b`       | `string` |

#### Returns

`boolean`

---

### saveLabelEditor() \{#savelabeleditor\}

```ts
protected saveLabelEditor(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1092](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1092)

#### Returns

`Promise`&lt;`void`&gt;

---

### searchColumnTitle() \{#searchcolumntitle\}

```ts
protected searchColumnTitle(result): string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1264](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1264)

#### Parameters

| Parameter | Type                                                                |
| --------- | ------------------------------------------------------------------- |
| `result`  | [`SearchResult`](/api/rxio-plugin-board/interfaces/SearchResult.md) |

#### Returns

`string`

---

### searchResultTitle() \{#searchresulttitle\}

```ts
protected searchResultTitle(result): string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1268](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1268)

#### Parameters

| Parameter | Type                                                                |
| --------- | ------------------------------------------------------------------- |
| `result`  | [`SearchResult`](/api/rxio-plugin-board/interfaces/SearchResult.md) |

#### Returns

`string`

---

### searchUnavailableText() \{#searchunavailabletext\}

```ts
protected searchUnavailableText(reason): string;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1272](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1272)

#### Parameters

| Parameter | Type                                                                                                                       |
| --------- | -------------------------------------------------------------------------------------------------------------------------- |
| `reason`  | \| [`BoardSearchUnavailableReason`](/api/rxio-plugin-board-angular/type-aliases/BoardSearchUnavailableReason.md) \| `null` |

#### Returns

`string`

---

### sortColumnBy() \{#sortcolumnby\}

```ts
protected sortColumnBy(columnId, mode): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:741](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L741)

#### Parameters

| Parameter  | Type                                                      |
| ---------- | --------------------------------------------------------- |
| `columnId` | `` `${string}-${string}-${string}-${string}-${string}` `` |
| `mode`     | `"dueDate"` \| `"title"`                                  |

#### Returns

`Promise`&lt;`void`&gt;

---

### startBoardDescription() \{#startboarddescription\}

```ts
protected startBoardDescription(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:597](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L597)

#### Returns

`void`

---

### startBoardTitle() \{#startboardtitle\}

```ts
protected startBoardTitle(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:576](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L576)

#### Returns

`void`

---

### startColumnTitle() \{#startcolumntitle\}

```ts
protected startColumnTitle(columnId): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:719](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L719)

#### Parameters

| Parameter  | Type                                                      |
| ---------- | --------------------------------------------------------- |
| `columnId` | `` `${string}-${string}-${string}-${string}-${string}` `` |

#### Returns

`void`

---

### startCreateLabel() \{#startcreatelabel\}

```ts
protected startCreateLabel(): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1073](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1073)

#### Returns

`void`

---

### startEditLabel() \{#starteditlabel\}

```ts
protected startEditLabel(label): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1078](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1078)

#### Parameters

| Parameter | Type                                                                    |
| --------- | ----------------------------------------------------------------------- |
| `label`   | [`BoardLabel`](/api/rxio-plugin-board-angular/interfaces/BoardLabel.md) |

#### Returns

`void`

---

### startTaskTitle() \{#starttasktitle\}

```ts
protected startTaskTitle(task): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:836](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L836)

#### Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `task`    | [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) |

#### Returns

`void`

---

### submitBoardComposer() \{#submitboardcomposer\}

```ts
protected submitBoardComposer(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:566](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L566)

建板后切到新板；建板落库期间用户已自己切过板则尊重用户的选择。

#### Returns

`Promise`&lt;`void`&gt;

---

### taskById() \{#taskbyid\}

```ts
protected taskById(taskId): Task | undefined;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:501](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L501)

#### Parameters

| Parameter | Type                                                                |
| --------- | ------------------------------------------------------------------- |
| `taskId`  | `` `${string}-${string}-${string}-${string}-${string}` `` \| `null` |

#### Returns

[`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md) \| `undefined`

---

### tasksOf() \{#tasksof\}

```ts
protected tasksOf(column): readonly Task[];
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:465](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L465)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

readonly [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md)[]

---

### toggleLabelFilter() \{#togglelabelfilter\}

```ts
protected toggleLabelFilter(name): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:708](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L708)

点击卡片上的标签即筛选（再次点击取消）。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `name`    | `string` |

#### Returns

`void`

---

### undo() \{#undo\}

```ts
protected undo(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:650](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L650)

#### Returns

`Promise`&lt;`void`&gt;

---

### undoFromToast() \{#undofromtoast\}

```ts
protected undoFromToast(): Promise<void>;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:658](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L658)

#### Returns

`Promise`&lt;`void`&gt;

---

### updateLabelEditor() \{#updatelabeleditor\}

```ts
protected updateLabelEditor(patch): void;
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:1083](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L1083)

#### Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `patch`   | `Partial`&lt;`LabelEditorState`&gt; |

#### Returns

`void`

---

### visibleTasksOf() \{#visibletasksof\}

```ts
protected visibleTasksOf(column): readonly Task[];
```

Defined in: [rxio-plugin-board-angular/src/board-view.ts:469](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-angular/src/board-view.ts#L469)

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `column`  | [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md) |

#### Returns

readonly [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md)[]
