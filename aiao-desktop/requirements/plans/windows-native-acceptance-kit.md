# Windows x64 安装版验收交接

适用 [US-010 安装启动](ADESK-US-010-evidence.md)、[US-011 本地工作区](ADESK-US-011-evidence.md)和 [US-012 升级卸载](ADESK-US-012-evidence.md)。这是操作清单，不是 Windows 通过记录。macOS 交叉构建只检查产物结构，不能验证 Windows 安装、WebView2 或工作区生命周期。

## 可用候选包

使用重打的 `0.1.1` → `0.1.2` 双版本套件。两包都保留卸载保护，内嵌应用是 x64，应用标识相同，PE 版本分别为 `0.1.1.0` 和 `0.1.2.0`。两包的内嵌入口 `main-2WFK3O4K.js` 和 `styles-6HQD7LFG.css` 已解包并与 [macOS 候选](../evidence/2026-12-05/macos-offline-kit-menu-repaired-candidate.json) 逐字节核对。不要混用此前的同版本旧包。两包均未正式签名、前端和工作区 schema 相同，适合安装和版本升级流程演练；schema 迁移须使用下文另造的夹具，官方更新源单独验收。[安装器文件与 SHA-256](../evidence/2026-12-05/windows-native-menu-repaired-candidate-pair.json)

候选存放在仓库的 `dist/aiao-desktop/windows-lifecycle-967107232/`。将两份安装器一并带到授权测试机；该目录是本地构建输出，不是下载地址。复制后先在该目录用 PowerShell 核对摘要：

```powershell
Get-FileHash -LiteralPath '.\Aiao Desktop Workspace Test_0.1.1_x64-setup.exe', '.\Aiao Desktop Workspace Test_0.1.2_x64-setup.exe' -Algorithm SHA256
```

逐项与上面的证据比对，不匹配则不运行。哈希只核对传输字节，不能使未签名候选成为可信发行物。

## 开始前

- 使用授权的 Windows x64 测试设备和独立测试账户，只在隔离应用标识 `io.aiao.desktop.workspace-test` 下写入合成数据。记录 Windows 版本及构建号、架构、WebView2 版本、测试时间和安装包 SHA-256。候选包不是可信发行版；遇到签名或系统安全策略拦截时记为未通过该路径，不更改设备安全策略。
- 核对候选的 SHA-256 再运行安装器。不要用候选覆盖正式应用。无 Node.js、pnpm 等前端开发工具的系统才可作为独立启动证据。若系统未预装可用的 WebView2，分别记录联网准备运行时和应用本身断网启动的结果。
- 准备浏览器工作区和外部备份：浏览器侧创建 `Browser-Only.txt` 和一条备忘录，切换深色外观后，从「磁盘工具」导出备份。将它放在安装版工作区之外，记录备份和正文的 SHA-256。稍后在安装版创建不同的 `Native-Only.txt`，不要使用真实用户文稿。
- 正常退出后再读磁盘快照。在「磁盘工具」抄录测试工作区的位置；对活动库、登记库和文件体清单取摘要。使用快照或设备快照隔离每个故障子场景。记录注入发生的阶段，不能用确认前取消代替写入开始后的强制中断。

## 在设备上执行

| 路径                       | 操作与观察                                                                                                                                                                                                                                                                                                                   | 对应证据                         |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| 全新安装、取消与重试       | 从空账户运行 NSIS；首次取消后检查系统应用入口、已安装应用记录和测试安装目录未出现可用版本。重新安装，分别从系统入口启动、正常退出并重开。                                                                                                                                                                                    | US-010 #2、#4、#5、#7            |
| 整机离线首次启动           | 安装后、首次启动前在测试设备上断开所有实际网络接口，保留断网证据；从系统入口启动。用 Finder 和 TextEdit 浏览或编辑本地文稿，确认远程内容没有伪造成功；重开后仍可用。                                                                                                                                                         | US-010 #3、#7                    |
| 持久化与工作区隔离         | 原生写入 `Native-Only.txt`、改外观、退出重进；浏览器不应看到 `Native-Only.txt`，原生不应自动看到 `Browser-Only.txt`。用原生系统选取面板导入浏览器备份，检查文稿字节、备忘录、外观、来源、导入结果，并退出重开复核。                                                                                                          | US-011 #1、#2、#4、#7            |
| 导入及目录故障             | 分开跑截断、路径非法、超限、不兼容备份；活动数据不变。再在测试卷上分别制造低空间、暂存目录写入拒绝以及数据写入但活动指针尚未切换时的终止。最后撤销工作区访问并启动，复原后重试。记录失败提示、是否清理暂存和是否保留原数据；拒绝访问时不得静默换存储。                                                                       | US-010 #6；US-011 #3、#5、#6、#7 |
| 安装器在应用运行时拒绝继续 | 保持旧版本运行并编辑未存储文稿，分别启动新版 NSIS 和卸载入口。检查安装器停住、旧进程仍正常并可继续编辑；在应用内先取消退出，再存储退出，检查原文稿。                                                                                                                                                                         | US-012 #2、#4、#8                |
| 升级和中断重试             | 使用同一应用标识的两个版本。先观察当前版本、目标版本、发布源和签名/摘要，再按应用提示保存及退出。分别验证正常升级，以及在安装器实际写入开始后终止、按安装器指引重试。记录被替换版本、重试版本、能否运行、数据及设置；另用确实不同 schema 的版本验证迁移失败不会切换活动指针。                                                | US-010 #5；US-012 #1、#3、#4、#8 |
| 拒绝系统卸载器直接删数据   | 退出应用后，在系统卸载器勾选「Delete app data」并确认。卸载应中止、提示使用磁盘工具，安装入口、活动库、登记库及文件体应保持原样。重跑卸载，留空该选项，确认只移除应用。                                                                                                                                                      | US-012 #5、#6、#8                |
| 保留及删除后的重装         | 先用「保留工作区并退出」，通过系统卸载、重装同一应用标识，确认有显式恢复入口。用合成工作区模拟待恢复标记写入失败，确认原数据、待恢复状态及重试入口仍在；解除故障后在同一窗口重试，读回文稿并确认下次启动不再提示恢复。另开隔离场景，在应用内明确选择删除工作区，再卸载重装，验证旧文稿和待恢复记录不存在、外部备份摘要不变。 | US-012 #5、#6、#7、#8            |

## 双版本 schema 相同时：补测原生迁移失败与恢复

两份候选的应用版本不同，但数据库 schema 都是 `2026120101`。直接互相安装不会触发迁移。下述**合成旧库**补测 US-012 #3 的失败、保留和重试，不代替真实旧版安装器到新版的升级。相同夹具的 [macOS 原生演练](../evidence/2026-12-05/macos-native-legacy-migration-rehearsal.json)已验证：失败时活动指针未切换；解除故障后实际执行主目录迁移，原文稿字节不变。

1. 用隔离候选创建 Windows 测试工作区并保存 `Native-Only.txt`。正常退出，确认没有同标识候选在运行。在 `%APPDATA%` 中只操作从磁盘工具确认的 `io.aiao.desktop.workspace-test` 工作区；把整个工作区复制到测试备份，再从备份复制一份作夹具。不得操作正式标识、真实工作区或外部用户文稿。
2. SQLite 对**夹具副本**运行 `PRAGMA quick_check;`，要求返回 `ok`。基础库 `rxdb-data/aiao-desktop.sqlite` 的 `schema:desktop` 必须是 `2026120101`，登记库 `workspace-state.sqlite` 的 `workspace_metadata` 必须为空。对夹具的基础库执行以下 SQL；第一次和第二次 `SELECT changes()` 均应返回 `1`。不能确认前置条件时不要使用该夹具。

   ```sql
   BEGIN IMMEDIATE;
   UPDATE "desktop$desktop_file"
   SET name = 'prasenjit'
   WHERE type = 'folder' AND name = 'stevejobs' AND "parentId" IN (
     SELECT id FROM "desktop$desktop_file" WHERE name = 'Users' AND "parentId" IS NULL
   );
   SELECT changes();
   UPDATE "desktop$system_preference"
   SET value = replace(value, '"stevejobs"', '"prasenjit"')
   WHERE key LIKE 'windows:layout:%';
   UPDATE "desktop$system_preference"
   SET value = json_set(value, '$.version', 2026112101)
   WHERE key = 'schema:desktop';
   SELECT changes();
   CREATE TRIGGER aiao_qa_block_migration
   BEFORE UPDATE OF value ON "desktop$system_preference"
   WHEN NEW.key = 'schema:desktop' AND json_extract(NEW.value, '$.version') > 2026112101
   BEGIN
     SELECT RAISE(ABORT, 'Aiao QA: block migration record');
   END;
   COMMIT;
   PRAGMA wal_checkpoint(TRUNCATE);
   ```

3. 保存备份不动，把夹具副本放到隔离候选的工作区位置。对基础库取 SHA-256 后启动。预期界面显示升级失败、两个 schema 版本和兼容旧版的恢复建议；正常退出后，基础库 SHA-256 仍一致，旧主目录仍为 `prasenjit`，登记库没有活动或待恢复代际，也没有残留的新代际文件。
4. 应用退出期间，只在夹具副本执行 `DROP TRIGGER aiao_qa_block_migration; PRAGMA wal_checkpoint(TRUNCATE);`，重新记录基础库 SHA-256，再启动候选。应能登录并读回文稿。退出后，基础库 SHA-256 仍与解除故障后相同；登记库指向新的活动代际，旧库和新库快检均 `ok`。基础库仍为 `2026112101` / `prasenjit`；新库为 `2026120101` / `stevejobs`，两代的文稿文件体 SHA-256 相同。

## 证据交付

每条路径登记「通过／失败／未运行」、版本前后、安装包摘要、系统窗口截图、错误原文和重试结果。落盘文件仅归档测试数据的相对路径及摘要，去掉用户名、凭据和无关用户文件。签名的正式安装包、官方更新源及受支持架构清单另按 [安装版发布说明](../../apps/tauri/README.md) 取证。只有系统确认前取消、交叉构建或安装器能被解包时，对应的中断或发布 AC 仍未通过。
