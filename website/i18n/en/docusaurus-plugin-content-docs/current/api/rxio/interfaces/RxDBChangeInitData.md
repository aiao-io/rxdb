# RxDBChangeInitData

Defined in: [rxio/src/system/types.ts:655](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L655)

初始化数据

## Properties

### createdAt? \{#createdat\}

```ts
createdAt?: Date;
```

Defined in: [rxio/src/system/types.ts:696](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L696)

创建时间

#### Default

```ts
new Date();
```

---

### entity? \{#entity\}

```ts
entity?: string;
```

Defined in: [rxio/src/system/types.ts:679](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L679)

实体

---

### entityId? \{#entityid\}

```ts
entityId?: RxDBEntityId;
```

Defined in: [rxio/src/system/types.ts:683](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L683)

实体 ID

---

### id? \{#id\}

```ts
id?: number;
```

Defined in: [rxio/src/system/types.ts:659](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L659)

id

---

### inversePatch? \{#inversepatch\}

```ts
inversePatch?: Record<string, unknown> | null;
```

Defined in: [rxio/src/system/types.ts:687](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L687)

逆向补丁

---

### namespace? \{#namespace\}

```ts
namespace?: string;
```

Defined in: [rxio/src/system/types.ts:675](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L675)

命名空间

---

### patch? \{#patch\}

```ts
patch?: Record<string, unknown> | null;
```

Defined in: [rxio/src/system/types.ts:691](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L691)

补丁

---

### redoInvalidatedAt? \{#redoinvalidatedat\}

```ts
redoInvalidatedAt?: Date | null;
```

Defined in: [rxio/src/system/types.ts:713](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L713)

Redo 失效时间

---

### remoteId? \{#remoteid\}

```ts
remoteId?: number | null;
```

Defined in: [rxio/src/system/types.ts:663](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L663)

远程 ID

---

### revertChangedAt? \{#revertchangedat\}

```ts
revertChangedAt?: Date | null;
```

Defined in: [rxio/src/system/types.ts:705](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L705)

撤销时间

---

### revertChangeId? \{#revertchangeid\}

```ts
revertChangeId?: number | null;
```

Defined in: [rxio/src/system/types.ts:709](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L709)

撤销变更 ID

---

### transactionId? \{#transactionid\}

```ts
transactionId?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/src/system/types.ts:671](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L671)

事务 ID

---

### type? \{#type\}

```ts
type?: string;
```

Defined in: [rxio/src/system/types.ts:667](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L667)

类型

---

### updatedAt? \{#updatedat\}

```ts
updatedAt?: Date;
```

Defined in: [rxio/src/system/types.ts:701](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/types.ts#L701)

更新时间

#### Default

```ts
new Date();
```
