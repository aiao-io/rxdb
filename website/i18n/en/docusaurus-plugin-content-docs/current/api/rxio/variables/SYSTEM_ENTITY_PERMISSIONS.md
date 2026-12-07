# SYSTEM_ENTITY_PERMISSIONS

```ts
const SYSTEM_ENTITY_PERMISSIONS: object;
```

Defined in: [rxio/src/entity/entity-permissions.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-permissions.ts#L33)

系统表的权限声明：三操作都只许系统写

## Type Declaration

### create \{#create\}

```ts
readonly create: "system" = 'system';
```

### delete \{#delete\}

```ts
readonly delete: "system" = 'system';
```

### update \{#update\}

```ts
readonly update: "system" = 'system';
```

## Remarks

核心与插件贡献的系统表都必须显式写上它（或逐键等价的字面量），`RxDB.init()` 会逐表核对，
见 [assertSystemEntityPermissions](/api/rxio/functions/assertSystemEntityPermissions.md)。
