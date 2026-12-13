# AiaoRxBackupManifest

Defined in: [packages/rx/src/backup/backup.interface.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L39)

归档元数据。写在归档最前面，恢复时在写入目标之前完成兼容性校验。

## Properties

### adapter \{#adapter\}

```ts
readonly adapter: object;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L45)

#### engine

```ts
readonly engine: string;
```

数据库引擎，例如 `postgres`。

#### engineCompatibility

```ts
readonly engineCompatibility: string;
```

引擎数据格式兼容键；恢复时必须与目标逐字相等。

#### engineVersion

```ts
readonly engineVersion: string;
```

引擎完整版本，仅作记录。

#### extensions

```ts
readonly extensions: readonly string[];
```

源库加载的扩展；目标必须全部提供。

#### name

```ts
readonly name: string;
```

adapter 标识，例如 `pglite`。

#### storage

```ts
readonly storage: string;
```

源存储后端，例如 `memory` / `idb`，仅作记录。

---

### constraintFingerprint? \{#constraintfingerprint\}

```ts
readonly constraintFingerprint?: string;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:74](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L74)

实体级存储约束指纹（[getAiaoRxBackupConstraintFingerprint](/api/rx/functions/getAiaoRxBackupConstraintFingerprint.md) 的结果）。

#### Remarks

0.0.28 及更早写的归档没有这一项：恢复时只比其余各项（这类归档能核对的上限），只差约束的配置要等
`connect()` 的约束漂移检查才发现。旧版本读到带这一项的归档会忽略它，格式版本不变。

---

### createdAt \{#createdat\}

```ts
readonly createdAt: string;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:43](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L43)

快照捕获时间（ISO 8601）。

---

### encryption \{#encryption\}

```ts
readonly encryption:
  | {
  authDomain: string;
}
  | null;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:76](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L76)

加密认证域；无加密列时为 `null`。

---

### format \{#format\}

```ts
readonly format: "rx-backup";
```

Defined in: [packages/rx/src/backup/backup.interface.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L40)

---

### formatVersion \{#formatversion\}

```ts
readonly formatVersion: 1;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L41)

---

### rx \{#rx\}

```ts
readonly rx: object;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:59](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L59)

#### changeCodecVersion

```ts
readonly changeCodecVersion: number;
```

#### systemSchemaVersion

```ts
readonly systemSchemaVersion: number;
```

#### version

```ts
readonly version: string;
```

源 AiaoRx 版本，仅作记录；数据兼容性由下面两个版本号决定。

---

### schemaFingerprint \{#schemafingerprint\}

```ts
readonly schemaFingerprint: string;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:66](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L66)

[computeAiaoRxSchemaFingerprint](/api/rx/functions/computeAiaoRxSchemaFingerprint.md) 的结果。

---

### scope \{#scope\}

```ts
readonly scope: AiaoRxBackupScope;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L44)
