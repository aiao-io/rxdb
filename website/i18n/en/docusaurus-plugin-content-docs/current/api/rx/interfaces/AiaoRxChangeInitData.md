# AiaoRxChangeInitData

Defined in: [packages/rx/src/system/types.ts:663](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L663)

初始化数据

## Properties

### createdAt? \{#createdat\}

```ts
createdAt?: Date;
```

Defined in: [packages/rx/src/system/types.ts:704](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L704)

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

Defined in: [packages/rx/src/system/types.ts:687](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L687)

实体

---

### entityId? \{#entityid\}

```ts
entityId?: AiaoRxEntityId;
```

Defined in: [packages/rx/src/system/types.ts:691](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L691)

实体 ID

---

### id? \{#id\}

```ts
id?: number;
```

Defined in: [packages/rx/src/system/types.ts:667](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L667)

id

---

### inversePatch? \{#inversepatch\}

```ts
inversePatch?: Record<string, unknown> | null;
```

Defined in: [packages/rx/src/system/types.ts:695](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L695)

逆向补丁

---

### namespace? \{#namespace\}

```ts
namespace?: string;
```

Defined in: [packages/rx/src/system/types.ts:683](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L683)

命名空间

---

### patch? \{#patch\}

```ts
patch?: Record<string, unknown> | null;
```

Defined in: [packages/rx/src/system/types.ts:699](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L699)

补丁

---

### redoInvalidatedAt? \{#redoinvalidatedat\}

```ts
redoInvalidatedAt?: Date | null;
```

Defined in: [packages/rx/src/system/types.ts:721](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L721)

Redo 失效时间

---

### remoteId? \{#remoteid\}

```ts
remoteId?: number | null;
```

Defined in: [packages/rx/src/system/types.ts:671](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L671)

远程 ID

---

### revertChangedAt? \{#revertchangedat\}

```ts
revertChangedAt?: Date | null;
```

Defined in: [packages/rx/src/system/types.ts:713](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L713)

撤销时间

---

### revertChangeId? \{#revertchangeid\}

```ts
revertChangeId?: number | null;
```

Defined in: [packages/rx/src/system/types.ts:717](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L717)

撤销变更 ID

---

### transactionId? \{#transactionid\}

```ts
transactionId?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [packages/rx/src/system/types.ts:679](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L679)

事务 ID

---

### type? \{#type\}

```ts
type?: string;
```

Defined in: [packages/rx/src/system/types.ts:675](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L675)

类型

---

### updatedAt? \{#updatedat\}

```ts
updatedAt?: Date;
```

Defined in: [packages/rx/src/system/types.ts:709](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L709)

更新时间

#### Default

```ts
new Date();
```
