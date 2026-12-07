# RepositorySyncBeginEvent

Defined in: [rxio/src/rxio-events.ts:573](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L573)

Repository 同步开始事件

当开始执行 pullRepository(), pushRepository() 或 syncRepository() 时触发

## Constructors

### Constructor

```ts
new RepositorySyncBeginEvent(
   direction,
   namespace,
   entity,
   includeRelated
): RepositorySyncBeginEvent;
```

Defined in: [rxio/src/rxio-events.ts:576](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L576)

#### Parameters

| Parameter        | Type                                                                           | Description      |
| ---------------- | ------------------------------------------------------------------------------ | ---------------- |
| `direction`      | [`RepositorySyncDirection`](/api/rxio/type-aliases/RepositorySyncDirection.md) | 同步方向         |
| `namespace`      | `string`                                                                       | 命名空间         |
| `entity`         | `string`                                                                       | 实体名称         |
| `includeRelated` | `boolean`                                                                      | 是否包含关联实体 |

#### Returns

`RepositorySyncBeginEvent`

## Properties

### direction \{#direction\}

```ts
readonly direction: RepositorySyncDirection;
```

Defined in: [rxio/src/rxio-events.ts:578](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L578)

同步方向

---

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rxio/src/rxio-events.ts:582](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L582)

实体名称

---

### includeRelated \{#includerelated\}

```ts
readonly includeRelated: boolean;
```

Defined in: [rxio/src/rxio-events.ts:584](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L584)

是否包含关联实体

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [rxio/src/rxio-events.ts:580](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L580)

命名空间

---

### type \{#type\}

```ts
readonly type: "REPOSITORY_SYNC_BEGIN" = REPOSITORY_SYNC_BEGIN_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:574](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L574)
