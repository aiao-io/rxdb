# createBomViewSession()

```ts
function createBomViewSession(create, publish): object;
```

Defined in: [rx-plugin-bom/src/view-session.ts:9](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/view-session.ts#L9)

三框架共享挂载、输入去重和命令委托；工厂由框架层传入，状态以回调交付。

## Parameters

| Parameter | Type                                                                                 |
| --------- | ------------------------------------------------------------------------------------ |
| `create`  | (`db`, `input`) => [`BomViewHandle`](/api/rx-plugin-bom/interfaces/BomViewHandle.md) |
| `publish` | (`state`) => `void`                                                                  |

## Returns

`object`

### commands

```ts
commands: BomViewCommands;
```

### inputIdentity

```ts
inputIdentity: input => string;
```

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `input`   | [`BomViewInput`](/api/rx-plugin-bom/interfaces/BomViewInput.md) |

#### Returns

`string`

### release

```ts
release: () => void;
```

#### Returns

`void`

### sync

```ts
sync: (db, input) => void;
```

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `db`      | [`RxDB`](/api/rx/classes/RxDB.md)                               |
| `input`   | [`BomViewInput`](/api/rx-plugin-bom/interfaces/BomViewInput.md) |

#### Returns

`void`
