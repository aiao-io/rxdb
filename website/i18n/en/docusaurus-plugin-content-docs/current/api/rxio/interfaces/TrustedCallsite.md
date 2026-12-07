# TrustedCallsite

Defined in: [rxio/src/trusted-write/trusted-write-intent.ts:103](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-intent.ts#L103)

登记表的一行

## Remarks

刻意**不带**「产生工作树单元」字段：那一列是矩阵的结论，抄在这里就成了第二份真相，而两份真相
里迟早有一份是旧的。要这个答案就调插件侧的 `producesWorkingTreeEntry()`。

## Properties

### entrance \{#entrance\}

```ts
readonly entrance:
  | "unknown"
  | "crud"
  | "domain_recompute"
  | "remote_entity_apply"
  | "cleanup_expired"
  | "projection_rewrite"
  | "metadata_only_prefetch"
  | "query_cache_maintenance"
  | "raw_write"
  | "bulk_write"
  | "notify_external_update";
```

Defined in: [rxio/src/trusted-write/trusted-write-intent.ts:125](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-intent.ts#L125)

该意图在写入口语义矩阵里的行

---

### file \{#file\}

```ts
readonly file: string;
```

Defined in: [rxio/src/trusted-write/trusted-write-intent.ts:113](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-intent.ts#L113)

文件**基名**，不带目录也不带包名

#### Remarks

刻意只存基名：#1~#6 在 `@aiao/rxio-plugin-history/src/`、#7~#9 在 `@aiao/rxio-plugin-sync/src/`，
而 US-025 的抽包正是把它们从核心 `version/` 挪过去的那一次——存了目录，这张表就会在那一次
全面失配，而失配的九行里没有一行是真的漂了。基名与符号名一起唯一定位一处调用点，
重名由 T066 在全仓扫描时兜住（同名文件里出现同键声明会被报成重复登记）。

---

### intent \{#intent\}

```ts
readonly intent: TrustedWriteIntent;
```

Defined in: [rxio/src/trusted-write/trusted-write-intent.ts:122](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-intent.ts#L122)

调用点自报的意图

---

### symbol \{#symbol\}

```ts
readonly symbol: string;
```

Defined in: [rxio/src/trusted-write/trusted-write-intent.ts:116](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-intent.ts#L116)

实际发起该次批量重写的最内层具名函数

---

### verifiedAtLine \{#verifiedatline\}

```ts
readonly verifiedAtLine: number;
```

Defined in: [rxio/src/trusted-write/trusted-write-intent.ts:128](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-intent.ts#L128)

本次核对时的行号；**仅供存档**，不参与登记键

---

### writePrimitive \{#writeprimitive\}

```ts
readonly writePrimitive: TrustedWritePrimitive;
```

Defined in: [rxio/src/trusted-write/trusted-write-intent.ts:119](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-intent.ts#L119)

这一行调的是哪个写原语
