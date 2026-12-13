# BoardWriteNotifier

Defined in: [rx-plugin-board/src/write-notifier.ts:20](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/write-notifier.ts#L20)

写入事件通知器：三端绑定与测试订阅同一份事件流。

## Constructors

### Constructor

```ts
new BoardWriteNotifier(): BoardWriteNotifier;
```

#### Returns

`BoardWriteNotifier`

## Properties

### events$ \{#events\}

```ts
readonly events$: Observable<BoardWriteEvent>;
```

Defined in: [rx-plugin-board/src/write-notifier.ts:23](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/write-notifier.ts#L23)

## Methods

### complete() \{#complete\}

```ts
complete(): void;
```

Defined in: [rx-plugin-board/src/write-notifier.ts:29](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/write-notifier.ts#L29)

#### Returns

`void`

---

### next() \{#next\}

```ts
next(event): void;
```

Defined in: [rx-plugin-board/src/write-notifier.ts:25](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/write-notifier.ts#L25)

#### Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `event`   | [`BoardWriteEvent`](/api/rx-plugin-board/type-aliases/BoardWriteEvent.md) |

#### Returns

`void`
