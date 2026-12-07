# RxDBPluginStorage

Defined in: [rxio-plugin-storage/src/plugin.ts:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/plugin.ts#L24)

把 [RxdbFileStorage](/api/rxio-plugin-storage/classes/RxdbFileStorage.md) 安装到单个 RxDB 实例的插件生命周期对象。

## Remarks

三处宿主改动各占一条作用域条目——建服务、挂 `rxdb.storage`、注册 metadata 实体——
断开连接时按逆序退回：先摘实体、再摘属性、最后等 storage 排空。改造前这三件事
分散在构造函数、`install()`、`destroy()` 里，靠 `#ownsStorage` / `#registeredEntity`
两个布尔量对账；现在清单在作用域里，插件不再自己记。

服务只在**连接期间**存在：`storage` 在安装前与拆卸后都是 `undefined`。

## Extends

- [`RxDBPluginBase`](/api/rxio/classes/RxDBPluginBase.md)

## Implements

- [`IRxDBPlugin`](/api/rxio/interfaces/IRxDBPlugin.md)

## Constructors

### Constructor

```ts
new RxDBPluginStorage(rxdb, options?): RxDBPluginStorage;
```

Defined in: [rxio-plugin-storage/src/plugin.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/plugin.ts#L38)

创建 storage 插件生命周期对象。

#### Parameters

| Parameter  | Type                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------- |
| `rxdb`     | [`RxDB`](/api/rxio/classes/RxDB.md)                                                           |
| `options?` | [`RxDBStoragePluginOptions`](/api/rxio-plugin-storage/interfaces/RxDBStoragePluginOptions.md) |

#### Returns

`RxDBPluginStorage`

#### Overrides

[`RxDBPluginBase`](/api/rxio/classes/RxDBPluginBase.md).[`constructor`](/api/rxio/classes/RxDBPluginBase.md#constructor)

## Properties

### lifecycle \{#lifecycle\}

```ts
readonly lifecycle: "scoped";
```

Defined in: [rxio-plugin-storage/src/plugin.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/plugin.ts#L28)

已迁移到作用域拆卸，宿主不再调用 `destroy()`。

#### Implementation of

[`IRxDBPlugin`](/api/rxio/interfaces/IRxDBPlugin.md).[`lifecycle`](/api/rxio/interfaces/IRxDBPlugin.md#lifecycle)

---

### name \{#name\}

```ts
readonly name: "storage";
```

Defined in: [rxio-plugin-storage/src/plugin.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/plugin.ts#L30)

RxDB 插件唯一名称。

#### Implementation of

[`IRxDBPlugin`](/api/rxio/interfaces/IRxDBPlugin.md).[`name`](/api/rxio/interfaces/IRxDBPlugin.md#name)

---

### rxdb \{#rxdb\}

```ts
protected readonly rxdb: RxDB;
```

Defined in: [rxio/dist/rxio-plugin.d.ts:183](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-plugin.d.ts#L183)

#### Inherited from

[`RxDBPluginBase`](/api/rxio/classes/RxDBPluginBase.md).[`rxdb`](/api/rxio/classes/RxDBPluginBase.md#rxdb)

## Accessors

### storage \{#storage\}

#### Get Signature

```ts
get storage(): RxdbFileStorage | undefined;
```

Defined in: [rxio-plugin-storage/src/plugin.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/plugin.ts#L33)

当前连接纪元的文件存储服务；安装前与拆卸后为 `undefined`。

##### Returns

[`RxdbFileStorage`](/api/rxio-plugin-storage/classes/RxdbFileStorage.md) \| `undefined`

## Methods

### install() \{#install\}

```ts
install(scope): void;
```

Defined in: [rxio-plugin-storage/src/plugin.ts:44](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/plugin.ts#L44)

建服务、挂 `rxdb.storage`、注册 metadata 实体，三步各自登记撤销条目。

#### Parameters

| Parameter | Type                                                     |
| --------- | -------------------------------------------------------- |
| `scope`   | [`LifecycleScope`](/api/utils/classes/LifecycleScope.md) |

#### Returns

`void`

#### Implementation of

[`IRxDBPlugin`](/api/rxio/interfaces/IRxDBPlugin.md).[`install`](/api/rxio/interfaces/IRxDBPlugin.md#install)
