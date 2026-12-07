/**
 * scripts/commitizen.mjs
 *
 * commitizen 的 prompt / scope / type 配置。
 * 被 `pnpm commit` (czg) 消费，被 `commit-lint.mjs` 通过正则读取 scopes 做校验。
 *
 * 不要直接执行：本身只是导出 default 配置对象。
 */

import { execSync } from 'node:child_process';

// prettier-ignore
const scopes = [
  { value: 'aiao',                        name: 'aiao:                           框架变更' },
  { value: 'website',                     name: 'website:                        website 变更' },
  { value: 'utils',                       name: 'utils:                          utils 变更' },
  { value: 'code-editor',                 name: 'code-editor:                    code-editor 变更' },
  { value: 'i18n',                        name: 'i18n:                            i18n 变更' },
  { value: 'rxio',                          name: 'rxio:                             rxio 变更' },
  { value: 'rxio-test',                   name: 'rxio-test:                      rxio-test 变更' },
  { value: 'rxio-devtools',               name: 'rxio-devtools:                  rxio-devtools 变更' },
  { value: 'rxio-client-generator',       name: 'rxio-client-generator:          rxio-client-generator 变更' },
  { value: 'rxio-adapter-electron',       name: 'rxio-adapter-electron:          rxio-adapter-electron 变更' },
  { value: 'rxio-adapter-encrypted',      name: 'rxio-adapter-encrypted:         rxio-adapter-encrypted 变更' },
  { value: 'rxio-adapter-miniprogram',    name: 'rxio-adapter-miniprogram:       rxio-adapter-miniprogram 变更' },
  { value: 'rxio-adapter-pglite',         name: 'rxio-adapter-pglite:            rxio-adapter-pglite 变更' },
  { value: 'rxio-adapter-sqlite',         name: 'rxio-adapter-sqlite:            rxio-adapter-sqlite 变更' },
  { value: 'rxio-adapter-sqlite-core',    name: 'rxio-adapter-sqlite-core:       rxio-adapter-sqlite-core 变更' },
  { value: 'rxio-adapter-sqlite-wasm',    name: 'rxio-adapter-sqlite-wasm:       rxio-adapter-sqlite-wasm 变更' },
  { value: 'rxio-adapter-sqliteai',       name: 'rxio-adapter-sqliteai:          rxio-adapter-sqliteai 变更' },
  { value: 'rxio-adapter-supabase',       name: 'rxio-adapter-supabase:          rxio-adapter-supabase 变更' },
  { value: 'rxio-adapter-tauri',          name: 'rxio-adapter-tauri:             rxio-adapter-tauri 变更' },
  { value: 'rxio-adapter-wa-sqlite',      name: 'rxio-adapter-wa-sqlite:         rxio-adapter-wa-sqlite 变更' },
  { value: 'rxio-plugin-graph',           name: 'rxio-plugin-graph:              rxio-plugin-graph 变更' },
  { value: 'rxio-plugin-replay',          name: 'rxio-plugin-replay:             rxio-plugin-replay 变更' },
  { value: 'rxio-plugin-search',          name: 'rxio-plugin-search:             rxio-plugin-search 变更' },
  { value: 'rxio-plugin-storage',         name: 'rxio-plugin-storage:            rxio-plugin-storage 变更' },
  { value: 'rxio-plugin-workspace',       name: 'rxio-plugin-workspace:          rxio-plugin-workspace 变更' },
  { value: 'rxio-taro',                   name: 'rxio-taro:                      rxio-taro 变更' },
];

// 根据 `git status` 推测当前改动的包作为默认 scope：
//   git status --porcelain 一行列如 `M  packages/rxio/src/foo.ts`，
//   从中抽出 `packages` 后面的包名（限定 \w|-，避免掉进深层路径）。
// 没改 packages/ 时保持 undefined，由 commitizen 走手动选择。
const scopeComplete = execSync('git status --porcelain || true')
  .toString()
  .trim()
  .split('\n')
  .find(statusLine => statusLine.indexOf('M  packages') !== -1)
  ?.replace(/\//g, '%%')
  ?.match(/packages%%((\w|-)*)/)?.[1];

export default {
  /** @usage `pnpm commit :f` */
  alias: {
    f: 'docs(core): fix typos',
    b: 'chore(repo): bump dependencies'
  },
  messages: {
    type: '选择您要提交的更改类型：',
    scope: '\n更改的范围：',
    customScope: '提交的范围：',
    subject: '简短的代码描述：\n',
    body: '详细的代码描述，使用 "|" 符号换行：\n',
    breaking: '不兼容的描述：\n',
    footer: '关闭的问题（例如："fix #123", "re #123".）\n',
    confirmCommit: '你确认要这样提交吗？'
  },
  scopes,
  defaultScope: scopeComplete,
  scopesSearchValue: true,
  maxSubjectLength: 100,
  allowCustomScopes: false,
  allowEmptyScopes: false,
  allowCustomIssuePrefix: false,
  allowEmptyIssuePrefix: false,
  types: [
    // prettier-ignore
    { value: 'feat', name: 'feat:     ✨ 新功能' },
    { value: 'fix', name: 'fix:       🐛 修复错误' },
    { value: 'docs', name: 'docs:     📖 修改文档' },
    {
      value: 'cleanup',
      name: 'cleanup:  🧹代码清理 (不是 feat，不是 fix，且是 "src" 内的源代码更改)'
    },
    {
      value: 'chore',
      name: 'chore:    🔨杂活 (其他非 "src" 更改)'
    }
  ]
};
