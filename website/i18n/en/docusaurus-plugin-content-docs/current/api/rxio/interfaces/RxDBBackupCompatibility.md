# RxDBBackupCompatibility

Defined in: [rxio/src/backup/backup.interface.ts:79](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L79)

目标侧的兼容性期望，由 adapter 按预先提供的目标配置算出。

## Properties

### adapterName \{#adaptername\}

```ts
readonly adapterName: string;
```

Defined in: [rxio/src/backup/backup.interface.ts:80](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L80)

---

### authDomain \{#authdomain\}

```ts
readonly authDomain: string | null;
```

Defined in: [rxio/src/backup/backup.interface.ts:91](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L91)

目标的加密认证域；目标实体没有加密列时为 `null`。

---

### changeCodecVersion \{#changecodecversion\}

```ts
readonly changeCodecVersion: number;
```

Defined in: [rxio/src/backup/backup.interface.ts:86](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L86)

---

### constraintFingerprint \{#constraintfingerprint\}

```ts
readonly constraintFingerprint: string;
```

Defined in: [rxio/src/backup/backup.interface.ts:89](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L89)

目标的实体级存储约束指纹（[getRxDBBackupConstraintFingerprint](/api/rxio/functions/getRxDBBackupConstraintFingerprint.md)）。

---

### engine \{#engine\}

```ts
readonly engine: string;
```

Defined in: [rxio/src/backup/backup.interface.ts:81](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L81)

---

### engineCompatibility \{#enginecompatibility\}

```ts
readonly engineCompatibility: string;
```

Defined in: [rxio/src/backup/backup.interface.ts:82](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L82)

---

### extensions \{#extensions\}

```ts
readonly extensions: readonly string[];
```

Defined in: [rxio/src/backup/backup.interface.ts:84](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L84)

目标能提供的扩展。

---

### schemaFingerprint \{#schemafingerprint\}

```ts
readonly schemaFingerprint: string;
```

Defined in: [rxio/src/backup/backup.interface.ts:87](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L87)

---

### systemSchemaVersion \{#systemschemaversion\}

```ts
readonly systemSchemaVersion: number;
```

Defined in: [rxio/src/backup/backup.interface.ts:85](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L85)
