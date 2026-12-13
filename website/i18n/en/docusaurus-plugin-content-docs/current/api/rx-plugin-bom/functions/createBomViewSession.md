# createBomViewSession()

```ts
function createBomViewSession(create, publish): object;
```

Defined in: [packages/rx-plugin-bom/src/view-session.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-session.ts#L9)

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
| `db`      | [`AiaoRx`](/api/rx/classes/AiaoRx.md)                           |
| `input`   | [`BomViewInput`](/api/rx-plugin-bom/interfaces/BomViewInput.md) |

#### Returns

`void`
