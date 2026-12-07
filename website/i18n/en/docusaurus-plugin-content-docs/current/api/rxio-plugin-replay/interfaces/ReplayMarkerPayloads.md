# ReplayMarkerPayloads

Defined in: [rxio-plugin-replay/src/markers.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/markers.ts#L27)

各标记 tag 对应的 payload 形状。

## Properties

### rxdb-replay:commit \{#rxdb-replaycommit\}

```ts
readonly "rxdb-replay:commit": object;
```

Defined in: [rxio-plugin-replay/src/markers.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/markers.ts#L28)

#### branchId

```ts
readonly branchId: string;
```

#### commitId

```ts
readonly commitId: string;
```

---

### rxdb-replay:gap \{#rxdb-replaygap\}

```ts
readonly "rxdb-replay:gap": object;
```

Defined in: [rxio-plugin-replay/src/markers.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/markers.ts#L30)

#### reason

```ts
readonly reason: "stash_unavailable";
```

---

### rxdb-replay:truncated \{#rxdb-replaytruncated\}

```ts
readonly "rxdb-replay:truncated": object;
```

Defined in: [rxio-plugin-replay/src/markers.ts:29](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/markers.ts#L29)

#### code

```ts
readonly code: ReplayTruncatedCode;
```

#### limitBytes

```ts
readonly limitBytes: number;
```
