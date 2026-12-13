# AiaoRxBackupCompatibility

Defined in: [packages/rx/src/backup/backup.interface.ts:82](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L82)

目标侧的兼容性期望，由 adapter 按预先提供的目标配置算出。

## Properties

### adapterName \{#adaptername\}

```ts
readonly adapterName: string;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:83](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L83)

---

### authDomain \{#authdomain\}

```ts
readonly authDomain: string | null;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:94](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L94)

目标的加密认证域；目标实体没有加密列时为 `null`。

---

### changeCodecVersion \{#changecodecversion\}

```ts
readonly changeCodecVersion: number;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:89](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L89)

---

### constraintFingerprint \{#constraintfingerprint\}

```ts
readonly constraintFingerprint: string;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:92](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L92)

目标的实体级存储约束指纹（[getAiaoRxBackupConstraintFingerprint](/api/rx/functions/getAiaoRxBackupConstraintFingerprint.md)）。

---

### engine \{#engine\}

```ts
readonly engine: string;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:84](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L84)

---

### engineCompatibility \{#enginecompatibility\}

```ts
readonly engineCompatibility: string;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:85](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L85)

---

### extensions \{#extensions\}

```ts
readonly extensions: readonly string[];
```

Defined in: [packages/rx/src/backup/backup.interface.ts:87](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L87)

目标能提供的扩展。

---

### schemaFingerprint \{#schemafingerprint\}

```ts
readonly schemaFingerprint: string;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:90](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L90)

---

### systemSchemaVersion \{#systemschemaversion\}

```ts
readonly systemSchemaVersion: number;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:88](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L88)
