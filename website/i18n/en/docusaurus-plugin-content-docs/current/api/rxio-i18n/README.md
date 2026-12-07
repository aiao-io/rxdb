# rxio-i18n

A framework-independent client internationalization runtime for Aiao RxDB. It handles ICU messages, locale negotiation, date and number formatting, catalog overlays, persistence, diagnostics, and reactive updates.

## Use in the workspace

Run this from the consumer package in the cloned workspace.

```bash
pnpm add '@aiao/rxio-i18n@workspace:*'
```

## Create a runtime

```ts
import { I18n } from '@aiao/rxio-i18n';

const i18n = new I18n({
  defaultLocale: 'zh-Hans',
  deviceLocale: navigator.language,
  catalogs: [
    { locale: 'zh-Hans', namespace: 'app', messages: { greeting: '你好，{name}' } },
    `{ locale: 'en', namespace: 'app', messages: { greeting: 'Hello, {name}' } }`
  ]
});

i18n.t('greeting', { name: 'Ada' });
i18n.formatDate(new Date(), { dateStyle: 'long' });
await i18n.setLocale('en');
```

`resolveUiLocale()` normalizes `en`, `en-US`, and `en-GB` to `en`, and `zh`, `zh-CN`, and `zh-Hans-CN` to `zh-Hans`. Unknown values use the configured fallback contract.

## Catalogs and persistence

Use `registerCatalog()` for bundled messages. Use `setMessages()` for application overrides and `setRemoteMessages()` for a separately managed remote catalog. Catalogs are resolved by locale, namespace, and key, with the most specific locale first.

For persistence, add `i18nEntities()` to the database entity list before `RxDB.init()` or the first connection, then pass the database to `I18n` and await `i18n.init()` before rendering locale-dependent UI.

```ts
import { I18n } from '@aiao/rxio-i18n';

const i18n = new I18n({
  rxdb: database,
  defaultLocale: 'zh-Hans',
  deviceLocale: navigator.language,
  catalogs
});

await i18n.init();
```

The runtime exposes `locale$`, `availableLocales$`, `changes$`, and diagnostics APIs. Call `destroy()` when the application-owned runtime is disposed.

## Framework bindings

- `@aiao/rxio-i18n-angular` provides Angular injection and Signals integration.
- `@aiao/rxio-i18n-react` provides the React provider and `useI18n()` hook.
- `@aiao/rxio-i18n-vue` provides Vue injection and `useI18n()` composable.

All bindings consume the same `I18n` instance and catalog contract. Run core tests with:

```bash
pnpm  nx test rxio-i18n --run
```

Read the [English i18n guide](https://rxio.aiao.io/en/docs/i18n/) and the [Chinese mirror](https://github.com/aiao-io/rxio/blob/main/packages/rxio-i18n/README.zh-CN.md) for remote catalogs and diagnostics.

Aiao RxDB 客户端的响应式国际化运行时。

## Classes

| Class                                                                | Description                                                       |
| -------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [I18n](/api/rxio-i18n/classes/I18n.md)                               | 以 RxDB 语言偏好及目录为数据源的国际化运行时。                    |
| [I18nSettings](/api/rxio-i18n/classes/I18nSettings.md)               | 当前设备的语言状态；不参与跨设备同步。                            |
| [MessageEntry](/api/rxio-i18n/classes/MessageEntry.md)               | 本地持久覆盖行，永不被远端目录清理。                              |
| [MissingMessageEntry](/api/rxio-i18n/classes/MissingMessageEntry.md) | 缺失 key 的本地诊断行。                                           |
| [RemoteMessageEntry](/api/rxio-i18n/classes/RemoteMessageEntry.md)   | 远端目录缓存，和 MessageEntry 分表以隔离 QueryCache orphan 清理。 |

## Interfaces

| Interface                                                                               | Description                                         |
| --------------------------------------------------------------------------------------- | --------------------------------------------------- |
| [CatalogMessage](/api/rxio-i18n/interfaces/CatalogMessage.md)                           | 单条目录消息的结构。                                |
| [I18nInspectedMessage](/api/rxio-i18n/interfaces/I18nInspectedMessage.md)               | 一条目录消息及其存储层。                            |
| [I18nInspectedMissingMessage](/api/rxio-i18n/interfaces/I18nInspectedMissingMessage.md) | 一条缺失文案诊断。                                  |
| [I18nInspection](/api/rxio-i18n/interfaces/I18nInspection.md)                           | 脱离运行时可变状态、可直接序列化的检视快照。        |
| [I18nOptions](/api/rxio-i18n/interfaces/I18nOptions.md)                                 | 客户端国际化运行时选项。                            |
| [LocalePreferences](/api/rxio-i18n/interfaces/LocalePreferences.md)                     | locale 回退链的唯一数据契约，供 UI 与数据翻译共用。 |
| [MessageCatalog](/api/rxio-i18n/interfaces/MessageCatalog.md)                           | 一组属于同一语言及命名空间的 ICU 源文案。           |
| [ResolvedMessage](/api/rxio-i18n/interfaces/ResolvedMessage.md)                         | 查找结果；未命中时 value 为 undefined。             |

## Type Aliases

| Type Alias                                                    | Description                        |
| ------------------------------------------------------------- | ---------------------------------- |
| [MessageSource](/api/rxio-i18n/type-aliases/MessageSource.md) | 文案来源，按所在存储层决定优先级。 |
| [UiLocale](/api/rxio-i18n/type-aliases/UiLocale.md)           | 当前 UI 支持的语言。               |

## Functions

| Function                                                             | Description                                                  |
| -------------------------------------------------------------------- | ------------------------------------------------------------ |
| [buildLocaleChain](/api/rxio-i18n/functions/buildLocaleChain.md)     | 每个节点先精确匹配再查父语言，最后按首次出现顺序去重。       |
| [canonicalizeLocale](/api/rxio-i18n/functions/canonicalizeLocale.md) | 将非空 BCP 47 标签规范化；非法标签抛出 RangeError。          |
| [catalogMessages](/api/rxio-i18n/functions/catalogMessages.md)       | 完整校验目录后才返回行，调用者可原子合入。                   |
| [i18nEntities](/api/rxio-i18n/functions/i18nEntities.md)             | 在 RxDB.init() 前把返回的实体加入 config.entities。          |
| [messageId](/api/rxio-i18n/functions/messageId.md)                   | 用 JSON 元组编码身份，分隔符出现在字段内也不碰撞。           |
| [resolveMessage](/api/rxio-i18n/functions/resolveMessage.md)         | 按语言链查找消息；同语言的层优先级由调用者合并后的行决定。   |
| [resolveUiLocale](/api/rxio-i18n/functions/resolveUiLocale.md)       | 将宿主语言归一到当前 UI 支持的语言集合，未知值回退简体中文。 |

## References

### I18nRuntime \{#i18nruntime\}

Renames and re-exports [I18n](/api/rxio-i18n/classes/I18n.md)
