# EntityListComponent

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:185](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L185)

实体列表组件

封装了实体列表的完整 UI：工具栏（显示名称、筛选、撤销/重做、新增）+ 数据表格。
通过 `namespace` 和 `name` 输入定位 RxDB 实体，实现懒加载分页和 CRUD 操作。

## Example

```html
<rxio-entity-list [name]="name()" [namespace]="namespace()" />
```

## Constructors

### Constructor

```ts
new EntityListComponent(): EntityListComponent;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:595](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L595)

#### Returns

`EntityListComponent`

## Properties

### $isFilterQuery \{#isfilterquery\}

```ts
readonly $isFilterQuery: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:456](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L456)

---

### alreadyLinkedIds \{#alreadylinkedids\}

```ts
readonly alreadyLinkedIds: InputSignal<Set<string>>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:438](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L438)

已关联的实体 ID 集合（选择模式下过滤掉，不再展示）

---

### baseTableColumns \{#basetablecolumns\}

```ts
protected readonly baseTableColumns: Signal<ColumnsDefine>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:364](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L364)

---

### canRedo \{#canredo\}

```ts
readonly canRedo: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:509](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L509)

---

### canUndo \{#canundo\}

```ts
readonly canUndo: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:508](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L508)

---

### createFormFieldConfigs \{#createformfieldconfigs\}

```ts
readonly createFormFieldConfigs: Signal<FormFieldConfig[]>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:527](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L527)

---

### creationChain \{#creationchain\}

```ts
readonly creationChain: InputSignal<string[]>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:423](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L423)

创建链路中的实体类型（namespace:name），用于阻断循环创建

---

### deleteConfirmTpl \{#deleteconfirmtpl\}

```ts
readonly deleteConfirmTpl: Signal<TemplateRef<void> | undefined>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:546](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L546)

删除确认弹层模板（误删成本高，撤销入口不显眼）。

---

### deleteError \{#deleteerror\}

```ts
readonly deleteError: WritableSignal<string | null>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:548](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L548)

最近一次删除被存储层拒绝的原因（如仍被其他记录引用）；重新删除或切换实体时清除，`null` 为无错误

---

### displayName \{#displayname\}

```ts
readonly displayName: Signal<string>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:470](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L470)

---

### draftParentEntity \{#draftparententity\}

```ts
readonly draftParentEntity: InputSignal<EntityInstance | null>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:417](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L417)

草稿父实体（用于级联新增场景，子实体通过关系API注册到父实体）

---

### editChain \{#editchain\}

```ts
readonly editChain: InputSignal<string[]>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:426](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L426)

已打开详情对话框的记录 id 栈（含祖先记录），「查看」前检查以防无限套娃

---

### filteredCount \{#filteredcount\}

```ts
readonly filteredCount: Signal<number>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:494](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L494)

---

### filterQuery \{#filterquery\}

```ts
readonly filterQuery: WritableSignal<FilterQuery>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:450](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L450)

---

### fixedFormData \{#fixedformdata\}

```ts
readonly fixedFormData: InputSignal<EntityFormData | undefined>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:414](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L414)

预填充的外键数据（级联新增时传递给子实体对话框）

---

### fixedQuery \{#fixedquery\}

```ts
readonly fixedQuery: InputSignal<FilterQuery | undefined>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:408](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L408)

固定查询条件，与用户筛选条件做 AND 合并（用于关系属性过滤，如 ownerId = currentId）

---

### Funnel \{#funnel\}

```ts
protected readonly Funnel: typeof LucideFunnel;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:339](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L339)

---

### initialFilter \{#initialfilter\}

```ts
readonly initialFilter: InputSignal<string | undefined>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:411](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L411)

外部导航传入的初始筛选条件（JSON 字符串），如 Query Builder「应用到实体浏览」

---

### isBrowser \{#isbrowser\}

```ts
readonly isBrowser: boolean;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:468](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L468)

---

### isCreateBlocked \{#iscreateblocked\}

```ts
readonly isCreateBlocked: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:489](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L489)

当前实体不接受从列表新增：`create` 只许系统写，或已在祖先创建链路中（循环创建检测）

---

### isInitialLoading \{#isinitialloading\}

```ts
readonly isInitialLoading: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:496](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L496)

---

### isLoadingMore \{#isloadingmore\}

```ts
readonly isLoadingMore: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:501](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L501)

---

### isM2m \{#ism2m\}

```ts
readonly isM2m: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:542](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L542)

---

### isQueryActive \{#isqueryactive\}

```ts
readonly isQueryActive: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:493](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L493)

---

### isSelectMode \{#isselectmode\}

```ts
readonly isSelectMode: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:541](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L541)

---

### listTableOptions \{#listtableoptions\}

```ts
protected readonly listTableOptions: Signal<Partial<ListTableConstructorOptions>>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:375](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L375)

---

### loadMore \{#loadmore\}

```ts
protected readonly loadMore: Signal<(() => void) | undefined>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:398](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L398)

---

### m2mAlreadyLinkedIds \{#m2malreadylinkedids\}

```ts
readonly m2mAlreadyLinkedIds: Signal<Set<string>>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:580](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L580)

---

### m2mSelectTpl \{#m2mselecttpl\}

```ts
readonly m2mSelectTpl: Signal<TemplateRef<void> | undefined>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:544](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L544)

---

### mode \{#mode\}

```ts
readonly mode: InputSignal<"select" | "default">;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:435](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L435)

列表模式：default=普通列表, select=选择模式（带 checkbox 列）

---

### name \{#name\}

```ts
readonly name: InputSignal<string>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:405](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L405)

---

### namespace \{#namespace\}

```ts
readonly namespace: InputSignal<string>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:404](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L404)

---

### overlayPositions \{#overlaypositions\}

```ts
protected readonly overlayPositions: (
  | {
  offsetY: number;
  originX: "end";
  originY: "bottom";
  overlayX: "end";
  overlayY: "top";
}
  | {
  offsetY: number;
  originX: "end";
  originY: "top";
  overlayX: "end";
  overlayY: "bottom";
})[];
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:381](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L381)

CDK Overlay 定位策略：优先下方右对齐，其次上方右对齐

---

### parentEntity \{#parententity\}

```ts
readonly parentEntity: InputSignal<EntityInstance | null>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:432](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L432)

父实体实例（用于 M2M 关系操作，包含 draft 和已保存实体）

---

### parentRelationName \{#parentrelationname\}

```ts
readonly parentRelationName: InputSignal<string | undefined>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:420](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L420)

父实体上关系属性名（如 'children'），用于调用 parent.children$.add(child)

---

### pendingQuery \{#pendingquery\}

```ts
readonly pendingQuery: WritableSignal<FilterQuery>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:460](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L460)

---

### pendingQueryValid \{#pendingqueryvalid\}

```ts
readonly pendingQueryValid: WritableSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:466](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L466)

---

### queryBuilderFields \{#querybuilderfields\}

```ts
readonly queryBuilderFields: Signal<FieldMetadata[]>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:519](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L519)

---

### Redo2 \{#redo2\}

```ts
protected readonly Redo2: typeof LucideRedo2;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:338](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L338)

---

### redoCount \{#redocount\}

```ts
readonly redoCount: Signal<number>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:507](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L507)

---

### redoHint \{#redohint\}

```ts
readonly redoHint: Signal<string | null>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:515](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L515)

重做按钮停用时的说明，同 [undoHint](#undohint)

---

### relationKind \{#relationkind\}

```ts
readonly relationKind: InputSignal<RelationKind | undefined>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:429](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L429)

关系类型（MANY_TO_MANY 时启用选择模式）

---

### reorderError \{#reordererror\}

```ts
readonly reorderError: WritableSignal<string | null>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:554](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L554)

最近一次拖放排序落库失败的提示；`null` 为无错误

---

### rowDragEnabled \{#rowdragenabled\}

```ts
readonly rowDragEnabled: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:557](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L557)

当前列表是否允许拖放排序（行拖动手柄是否显示）

---

### saveToast \{#savetoast\}

```ts
readonly saveToast: WritableSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:550](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L550)

保存成功 toast（2 秒自动消失）。

---

### selectedCount \{#selectedcount\}

```ts
readonly selectedCount: Signal<number>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:578](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L578)

---

### selectedIds \{#selectedids\}

```ts
readonly selectedIds: WritableSignal<Set<string>>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:577](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L577)

---

### selectionCancelled \{#selectioncancelled\}

```ts
readonly selectionCancelled: OutputEmitterRef<void>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:447](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L447)

选择模式：取消选择时触发

---

### selectionConfirmed \{#selectionconfirmed\}

```ts
readonly selectionConfirmed: OutputEmitterRef<EntityInstance[]>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:444](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L444)

选择模式：确认选择时触发，携带选中的实体实例

---

### showFilterPopover \{#showfilterpopover\}

```ts
readonly showFilterPopover: WritableSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:458](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L458)

---

### sourceTableRecords \{#sourcetablerecords\}

```ts
protected readonly sourceTableRecords: Signal<EntityTableRecord[]>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:345](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L345)

---

### tableColumns \{#tablecolumns\}

```ts
readonly tableColumns: Signal<ColumnDefine[]>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:534](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L534)

---

### tableRecords \{#tablerecords\}

```ts
readonly tableRecords: Signal<EntityTableRecord[]>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:538](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L538)

---

### Undo2 \{#undo2\}

```ts
protected readonly Undo2: typeof LucideUndo2;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:337](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L337)

---

### undoCount \{#undocount\}

```ts
readonly undoCount: Signal<number>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:506](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L506)

---

### undoHint \{#undohint\}

```ts
readonly undoHint: Signal<string | null>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:511](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L511)

撤销按钮停用时的说明：栈停在子分支分叉点（US-315）；能撤销或不是这个原因时为 `null`

---

### viewEntity \{#viewentity\}

```ts
readonly viewEntity: OutputEmitterRef<EntityTableRecord>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:441](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L441)

点击「查看」按钮时触发，携带对应行记录；组件同时打开内置编辑对话框（记录已在 editChain 中或为未保存草稿时仅 emit）

---

### viewFields \{#viewfields\}

```ts
readonly viewFields: Signal<ListViewField[]>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:535](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L535)

---

### viewState \{#viewstate\}

```ts
protected readonly viewState: WritableSignal<ListViewState>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:341](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L341)

---

### writeBlockedMessage \{#writeblockedmessage\}

```ts
readonly writeBlockedMessage: Signal<string | undefined>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:481](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L481)

整个实体的写入口为什么都关着（US-029 AC#20）：只读实例，或有规则形式的操作而授权快照还没取到；
列表顶部据此给出可读的原因，`undefined` 时不出提示

---

### X \{#x\}

```ts
protected readonly X: typeof LucideX;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:340](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L340)

## Accessors

### modelI18n \{#modeli18n\}

#### Get Signature

```ts
get modelI18n(): ModelI18n;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:591](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L591)

##### Returns

[`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)

---

### t \{#t\}

#### Get Signature

```ts
get t(): (key, params?) => string;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:588](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L588)

##### Returns

(`key`, `params?`) => `string`

## Methods

### applyFilter() \{#applyfilter\}

```ts
applyFilter(): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:642](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L642)

#### Returns

`void`

---

### cancelDelete() \{#canceldelete\}

```ts
cancelDelete(): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:746](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L746)

#### Returns

`void`

---

### cancelSelection() \{#cancelselection\}

```ts
cancelSelection(): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:864](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L864)

#### Returns

`void`

---

### confirmDelete() \{#confirmdelete\}

```ts
confirmDelete(): Promise<void>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:720](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L720)

确认弹层里的删除执行（与删除图标同一条路径）。

#### Returns

`Promise`&lt;`void`&gt;

---

### confirmSelection() \{#confirmselection\}

```ts
confirmSelection(): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:854](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L854)

#### Returns

`void`

---

### m2mCancelSelection() \{#m2mcancelselection\}

```ts
m2mCancelSelection(): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:850](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L850)

#### Returns

`void`

---

### onBatchUpdated() \{#onbatchupdated\}

```ts
onBatchUpdated(mutations): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:754](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L754)

#### Parameters

| Parameter   | Type                                                                         |
| ----------- | ---------------------------------------------------------------------------- |
| `mutations` | [`BatchChangeItem`](/api/rxio-model-angular/interfaces/BatchChangeItem.md)[] |

#### Returns

`void`

---

### onCellChanged() \{#oncellchanged\}

```ts
onCellChanged(event): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:679](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L679)

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `event`   | [`CellChangeEvent`](/api/rxio-model-angular/interfaces/CellChangeEvent.md) |

#### Returns

`void`

---

### onIconClicked() \{#oniconclicked\}

```ts
onIconClicked(event): Promise<void>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:709](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L709)

#### Parameters

| Parameter      | Type                                                                                                              |
| -------------- | ----------------------------------------------------------------------------------------------------------------- |
| `event`        | \{ `name`: `string`; `record`: [`EntityTableRecord`](/api/rxio-model-angular/interfaces/EntityTableRecord.md); \} |
| `event.name`   | `string`                                                                                                          |
| `event.record` | [`EntityTableRecord`](/api/rxio-model-angular/interfaces/EntityTableRecord.md)                                    |

#### Returns

`Promise`&lt;`void`&gt;

---

### onKeydown() \{#onkeydown\}

```ts
onKeydown(e): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:653](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L653)

#### Parameters

| Parameter | Type            |
| --------- | --------------- |
| `e`       | `KeyboardEvent` |

#### Returns

`void`

---

### onM2mSelectionConfirmed() \{#onm2mselectionconfirmed\}

```ts
onM2mSelectionConfirmed(entities): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:827](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L827)

#### Parameters

| Parameter  | Type                                                                         |
| ---------- | ---------------------------------------------------------------------------- |
| `entities` | [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md)[] |

#### Returns

`void`

---

### onQueryChange() \{#onquerychange\}

```ts
onQueryChange(query): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:671](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L671)

#### Parameters

| Parameter | Type                                                                           |
| --------- | ------------------------------------------------------------------------------ |
| `query`   | \| \{ `combinator`: `"and"` \| `"or"`; `rules`: `unknown`[]; \} \| `undefined` |

#### Returns

`void`

---

### onRowDeleted() \{#onrowdeleted\}

```ts
onRowDeleted(event): Promise<void>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:750](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L750)

#### Parameters

| Parameter | Type                                                                           |
| --------- | ------------------------------------------------------------------------------ |
| `event`   | [`EntityTableRecord`](/api/rxio-model-angular/interfaces/EntityTableRecord.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### onRowMoved() \{#onrowmoved\}

```ts
onRowMoved(move): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:871](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L871)

单行拖放：允许时按界面上的邻居落库重排，不允许或失败时把表格恢复原顺序（US-028）。

#### Parameters

| Parameter | Type                                                                 |
| --------- | -------------------------------------------------------------------- |
| `move`    | [`RowMoveEvent`](/api/rxio-model-angular/interfaces/RowMoveEvent.md) |

#### Returns

`void`

---

### onSortClicked() \{#onsortclicked\}

```ts
onSortClicked(event): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:891](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L891)

列头排序点击：驱动 cursor orderBy 重查（VTable 客户端排序已禁用）。

#### Parameters

| Parameter     | Type                                          |
| ------------- | --------------------------------------------- |
| `event`       | \{ `field`: `unknown`; `order`: `unknown`; \} |
| `event.field` | `unknown`                                     |
| `event.order` | `unknown`                                     |

#### Returns

`void`

---

### onValidationChange() \{#onvalidationchange\}

```ts
onValidationChange(result): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:675](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L675)

#### Parameters

| Parameter | Type                                                                         |
| --------- | ---------------------------------------------------------------------------- |
| `result`  | [`ValidationResult`](/api/rxio-model-angular/interfaces/ValidationResult.md) |

#### Returns

`void`

---

### onViewSettingsChange() \{#onviewsettingschange\}

```ts
onViewSettingsChange(value): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:884](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L884)

应用列表视图配置并同步手动排序约束。

#### Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `value`   | [`ListViewState`](/api/rxio-model-angular/interfaces/ListViewState.md) |

#### Returns

`void`

---

### openCreateDialog() \{#opencreatedialog\}

```ts
openCreateDialog(): Promise<void>;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:761](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L761)

#### Returns

`Promise`&lt;`void`&gt;

---

### openM2mSelectDialog() \{#openm2mselectdialog\}

```ts
openM2mSelectDialog(): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:808](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L808)

#### Returns

`void`

---

### redo() \{#redo\}

```ts
redo(): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:705](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L705)

#### Returns

`void`

---

### resetFilter() \{#resetfilter\}

```ts
resetFilter(): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:647](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L647)

#### Returns

`void`

---

### toggleFilterPopover() \{#togglefilterpopover\}

```ts
toggleFilterPopover(): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:638](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L638)

#### Returns

`void`

---

### undo() \{#undo\}

```ts
undo(): void;
```

Defined in: [rxio-model-angular/src/entity-list/entity-list.component.ts:701](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-list/entity-list.component.ts#L701)

#### Returns

`void`
