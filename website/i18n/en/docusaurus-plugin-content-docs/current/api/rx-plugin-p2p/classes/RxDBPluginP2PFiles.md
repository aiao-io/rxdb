# RxDBPluginP2PFiles

Defined in: [rx-plugin-p2p/src/plugin.ts:15](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-p2p/src/plugin.ts#L15)

P2P 插件壳：在 `use()` 时把清单实体登记进本实例配置。

## Remarks

实体只在 `init()`（`connect()` 的第一步）时绑定、建表，所以登记必须早于它，也不能放进 `install()`：
`init()` 失败后立刻重试时，安装会推迟到上一纪元释放完成之后，那时实体已经绑定完毕。
实体留在本实例配置里跨连接纪元复用，断连时由实体管理器按绑定记录解绑。

## Extends

- [`RxDBPluginBase`](/api/rx/classes/RxDBPluginBase.md)

## Implements

- [`IRxDBPlugin`](/api/rx/interfaces/IRxDBPlugin.md)

## Constructors

### Constructor

```ts
new RxDBPluginP2PFiles(rxdb): RxDBPluginP2PFiles;
```

Defined in: [rx-plugin-p2p/src/plugin.ts:25](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-p2p/src/plugin.ts#L25)

#### Parameters

| Parameter | Type                              | Description                |
| --------- | --------------------------------- | -------------------------- |
| `rxdb`    | [`RxDB`](/api/rx/classes/RxDB.md) | 要登记清单实体的数据库实例 |

#### Returns

`RxDBPluginP2PFiles`

#### Throws

Error 实例已经 `init()`（已调用过 `connect()`）

#### Overrides

[`RxDBPluginBase`](/api/rx/classes/RxDBPluginBase.md).[`constructor`](/api/rx/classes/RxDBPluginBase.md#constructor)

## Properties

### lifecycle \{#lifecycle\}

```ts
readonly lifecycle: "scoped";
```

Defined in: [rx-plugin-p2p/src/plugin.ts:17](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-p2p/src/plugin.ts#L17)

作用域式生命周期：不需要 `destroy()`。

#### Implementation of

[`IRxDBPlugin`](/api/rx/interfaces/IRxDBPlugin.md).[`lifecycle`](/api/rx/interfaces/IRxDBPlugin.md#lifecycle)

---

### name \{#name\}

```ts
name: Uncapitalize<string> = 'p2pFiles';
```

Defined in: [rx-plugin-p2p/src/plugin.ts:19](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-p2p/src/plugin.ts#L19)

插件名。

#### Implementation of

[`IRxDBPlugin`](/api/rx/interfaces/IRxDBPlugin.md).[`name`](/api/rx/interfaces/IRxDBPlugin.md#name)

---

### rxdb \{#rxdb\}

```ts
protected readonly rxdb: RxDB;
```

Defined in: [rx/dist/rx-plugin.d.ts:183](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/dist/rx-plugin.d.ts#L183)

#### Inherited from

[`RxDBPluginBase`](/api/rx/classes/RxDBPluginBase.md).[`rxdb`](/api/rx/classes/RxDBPluginBase.md#rxdb)

## Methods

### install() \{#install\}

```ts
install(): void;
```

Defined in: [rx-plugin-p2p/src/plugin.ts:35](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-p2p/src/plugin.ts#L35)

清单实体已在 `use()` 时登记；连接期间不创建任何资源。

#### Returns

`void`

#### Implementation of

[`IRxDBPlugin`](/api/rx/interfaces/IRxDBPlugin.md).[`install`](/api/rx/interfaces/IRxDBPlugin.md#install)
