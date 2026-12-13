# RootTarget

Defined in: [packages/rx-admin/src/shell/root-binding.ts:4](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/shell/root-binding.ts#L4)

根节点（`<html>`）的最小契约。

## Properties

### style \{#style\}

```ts
readonly style: object;
```

Defined in: [packages/rx-admin/src/shell/root-binding.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/shell/root-binding.ts#L10)

内联样式。

#### removeProperty()

```ts
removeProperty(name): string;
```

##### Parameters

| Parameter | Type     |
| --------- | -------- |
| `name`    | `string` |

##### Returns

`string`

#### setProperty()

```ts
setProperty(name, value): void;
```

##### Parameters

| Parameter | Type     |
| --------- | -------- |
| `name`    | `string` |
| `value`   | `string` |

##### Returns

`void`

## Methods

### removeAttribute() \{#removeattribute\}

```ts
removeAttribute(name): void;
```

Defined in: [packages/rx-admin/src/shell/root-binding.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/shell/root-binding.ts#L8)

移除属性。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `name`    | `string` |

#### Returns

`void`

---

### setAttribute() \{#setattribute\}

```ts
setAttribute(name, value): void;
```

Defined in: [packages/rx-admin/src/shell/root-binding.ts:6](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/shell/root-binding.ts#L6)

设置属性。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `name`    | `string` |
| `value`   | `string` |

#### Returns

`void`
