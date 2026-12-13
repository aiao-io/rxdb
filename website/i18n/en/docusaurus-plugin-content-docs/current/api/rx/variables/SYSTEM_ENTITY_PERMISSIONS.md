# SYSTEM_ENTITY_PERMISSIONS

```ts
const SYSTEM_ENTITY_PERMISSIONS: object;
```

Defined in: [packages/rx/src/entity/entity-permissions.ts:33](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-permissions.ts#L33)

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

核心与插件贡献的系统表都必须显式写上它（或逐键等价的字面量），`AiaoRx.init()` 会逐表核对，
见 [assertSystemEntityPermissions](/api/rx/functions/assertSystemEntityPermissions.md)。
