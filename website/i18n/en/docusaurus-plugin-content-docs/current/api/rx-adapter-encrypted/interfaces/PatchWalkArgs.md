# PatchWalkArgs

Defined in: [packages/rx-adapter-encrypted/src/encrypt-patch.ts:7](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/encrypt-patch.ts#L7)

undo/redo change patch 加解密所需的实体身份、主键和 keyring。

## Properties

### entity \{#entity\}

```ts
entity: EntityMetadata;
```

Defined in: [packages/rx-adapter-encrypted/src/encrypt-patch.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/encrypt-patch.ts#L8)

---

### keyring \{#keyring\}

```ts
keyring: Keyring;
```

Defined in: [packages/rx-adapter-encrypted/src/encrypt-patch.ts:11](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/encrypt-patch.ts#L11)

---

### patch \{#patch\}

```ts
patch: Record<string, unknown>;
```

Defined in: [packages/rx-adapter-encrypted/src/encrypt-patch.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/encrypt-patch.ts#L10)

---

### primaryKeyString \{#primarykeystring\}

```ts
primaryKeyString: AiaoRxEntityId;
```

Defined in: [packages/rx-adapter-encrypted/src/encrypt-patch.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/encrypt-patch.ts#L9)
