# SYSTEM_ENTITY_PERMISSIONS

```ts
const SYSTEM_ENTITY_PERMISSIONS: object;
```

Defined in: [rxio/src/entity/entity-permissions.ts:33](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-permissions.ts#L33)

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
