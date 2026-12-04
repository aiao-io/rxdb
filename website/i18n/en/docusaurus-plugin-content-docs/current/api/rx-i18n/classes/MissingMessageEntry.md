# MissingMessageEntry

Defined in: [entities.ts:117](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L117)

缺失 key 的本地诊断行。

## Constructors

### Constructor

```ts
new MissingMessageEntry(): MissingMessageEntry;
```

#### Returns

`MissingMessageEntry`

## Properties

### id \{#id\}

```ts
id: string;
```

Defined in: [entities.ts:119](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L119)

语言、命名空间、key 的编码。

---

### key \{#key\}

```ts
key: string;
```

Defined in: [entities.ts:125](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L125)

缺失键。

---

### locale \{#locale\}

```ts
locale: string;
```

Defined in: [entities.ts:121](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L121)

缺失时语言。

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [entities.ts:123](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L123)

命名空间。

---

### updatedAt \{#updatedat\}

```ts
updatedAt: Date;
```

Defined in: [entities.ts:127](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L127)

首次观察时间。
