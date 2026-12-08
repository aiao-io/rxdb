# Aiao Gateway

Node 26+ 安装包，服务在无交互终端时也能运行。默认管理页为 `http://127.0.0.1:4413/`，桌面连接地址为 `http://127.0.0.1:4414`。

## 打包与运行

在仓库里构建 tarball 后，把它复制到目标机器。在目标机器执行安装和启动。

```bash
pnpm nx run aiao-desktop-gateway:pack
npm install --global ./aiao-desktop-gateway-0.2.0.tgz
aiao-gateway serve
```

tarball 生成在 `dist/aiao-desktop/apps/`。`serve` 在前台运行，接收 `SIGTERM` 或 `SIGINT` 后关闭服务。

1. 打开启动日志里的管理页，从同一日志所指路径读取 `admin-token` 并登录。默认状态目录为 `~/.aiao-gateway`，也可用 `AIAO_GATEWAY_STATE_DIR` 指定绝对路径。
2. 设置桌面来源、可选的 Git 工作树和历史目录。桌面来源默认是 `https://desktop.aiao.io`。本地静态桌面可将来源改为 `http://127.0.0.1:4411`。保存后重启生效。
3. 在服务环境配置 `ANTHROPIC_API_KEY` 或 `ANTHROPIC_AUTH_TOKEN`。可选 `ANTHROPIC_BASE_URL`。也可通过 `AIAO_CODING_MODEL_ENV` 使用已有的私有模型凭据文件。用 `aiao-gateway doctor` 检查配置格式和模型凭据是否已提供。
4. 重启后在桌面「设置 → 远程目标」登记网关地址并勾选编码，然后配对。未配置固定码时，在管理页生成一次性配对码。新配对会替换旧连接。

本机 cladue 需要自动恢复连接时，可在服务环境或私有模型凭据文件配置 `AIAO_GATEWAY_PAIRING_CODE`。保持同一个回环地址，用固定配对码成功连接一次即可；直接填写本机端口和从「远程目标」登记的回环网关都支持。一次性配对码和异机网关仍需手动配对。

可用 `AIAO_GATEWAY_ADMIN_PORT` 和 `AIAO_GATEWAY_LOOPBACK_PORT` 设置端口。Git 工作树功能需要 `git`，并沿用现有网关对工作树的校验。

## 一个网关连接多个 Git 项目

在管理页的「Git 项目根目录」填入绝对路径，例如 `/srv/projects`，清空「单个 Git 工作树」，保存并重启。也可以在首次启动时设置 `AIAO_CODING_PROJECTS_ROOT`。更新到支持项目选择的桌面版本后，在 cladue 配对并从窗口顶部选择项目。新增克隆后点「刷新 Git 项目」。

网关递归扫描目录，跳过符号链接和 `node_modules`。普通克隆、本地仓库与 Git worktree 都可使用，仓库需要至少一个提交。每个项目都有独立的会话历史，默认保存到服务账户的 `~/.claude/projects/aiao-coding-<标识>/` 并在重启后保留。管理页可指定独立的历史目录；仅临时运行可设置 `AIAO_CODING_TEMPORARY_HISTORY=1`。切换项目时带回该项目在当前桌面连接中的草稿。GitHub 回显和同步需要符合条件的 GitHub 来源。

## Linux 常驻与局域网接入

包中有 `deploy/aiao-gateway.service`。创建 `aiao-gateway` 专用系统用户，按实际安装位置调整 `ExecStart`。把环境变量写到 `/etc/aiao-gateway/environment` 并设为 `0600`，然后安装服务单元并运行 `systemctl enable --now aiao-gateway`。

管理页始终绑定目标机器的回环地址。可用 SSH 转发管理端口，例如 `ssh -L 4413:127.0.0.1:4413 operator@gateway-host`，然后访问本机的 `127.0.0.1:4413`。令牌文件由服务用户持有，通过目标机器上的受权账户读取。

异机桌面使用 HTTPS 连接。设置 `AIAO_GATEWAY_BIND` 为选定的私有 IPv4 地址，设置 `AIAO_GATEWAY_CERT`、`AIAO_GATEWAY_KEY` 为 PEM 文件路径。证书须包含目标 IP 且被客户端浏览器信任。数据端口由 `AIAO_GATEWAY_PORT` 指定，默认 `8443`。桌面来源须是精确的 HTTPS Origin。
