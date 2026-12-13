---
sidebar_label: 'AiaoRxResource⟨T⟩'
---

# AiaoRxResource`<T>`

Defined in: [packages/rx-angular/src/hooks.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-angular/src/hooks.ts#L23)

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Properties

### error \{#error\}

```ts
readonly error: Signal<Error | undefined>;
```

Defined in: [packages/rx-angular/src/hooks.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-angular/src/hooks.ts#L27)

资源的错误

---

### hasValue \{#hasvalue\}

```ts
readonly hasValue: Signal<boolean>;
```

Defined in: [packages/rx-angular/src/hooks.ts:33](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-angular/src/hooks.ts#L33)

资源是否有值

---

### isEmpty \{#isempty\}

```ts
readonly isEmpty: Signal<boolean | undefined>;
```

Defined in: [packages/rx-angular/src/hooks.ts:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-angular/src/hooks.ts#L31)

资源是否为空

---

### isLoading \{#isloading\}

```ts
readonly isLoading: Signal<boolean>;
```

Defined in: [packages/rx-angular/src/hooks.ts:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-angular/src/hooks.ts#L29)

资源的加载状态

---

### value \{#value\}

```ts
readonly value: Signal<T>;
```

Defined in: [packages/rx-angular/src/hooks.ts:25](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-angular/src/hooks.ts#L25)

资源的值
