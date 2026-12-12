import { featureCatalog } from './feature-catalog';

export const HELP_EN = {
  'shell.help.backToTopics': 'Back to Help',
  'shell.help.externalContent': 'External Content',
  'shell.help.search': 'Search help',
  'shell.help.empty': 'No matching topics. Try a different word.',
  'shell.help.local.title': 'Local files and backups',
  'shell.help.local.text':
    'Finder files, Trash, app records and settings belong to this site in this browser profile. They do not sync to other devices. Before changing browser or site address, export a backup in Disk Utility. Keep the downloaded file outside the browser; restore it in Disk Utility at the destination.',
  'shell.help.erase.title': 'Erase or reset',
  'shell.help.erase.text':
    'Disk Utility → Erase replaces the files on Macintosh HD with the original files; app records and preferences stay. Settings → Apple Account → Sign Out also deletes app records, settings and earlier restore copies. Close other desktop tabs and back up first. Neither action deletes a downloaded backup or data at a remote service.',
  'shell.help.remote.title': 'Remote data',
  'shell.help.remote.text':
    'Weather and Maps contact external services. Open External Content in Desktop Help for the hosts and data sent. Aiao Code loads from its publisher. When you submit a cladue request, the paired gateway sends prompts, answers and any task files the model reads to the configured model. Usage may incur charges.',
  'shell.help.permissions.title': 'Permissions',
  'shell.help.permissions.text':
    'If the browser denies clipboard access, select the text and use the browser or system Copy command. Review permissions in the browser’s site settings before retrying. Importing a file copies the file you choose into Finder; it does not grant access to your entire disk. If persistent storage is denied, keep a downloaded backup.',
  'shell.help.shortcuts.text':
    'If the browser or system intercepts a shortcut, open Launchpad from the Dock to find an app. Use the red Close button instead of ⌘W and the Window menu to switch windows. With the keyboard, Tab to a menu title, press Enter, use the arrows to choose an item, and press Escape to leave.'
};

export const HELP_ZH = {
  'shell.help.backToTopics': '返回帮助',
  'shell.help.externalContent': '外部内容',
  'shell.help.search': '搜索帮助',
  'shell.help.empty': '没有匹配的主题。请换个词试试。',
  'shell.help.local.title': '本地文件与备份',
  'shell.help.local.text':
    '访达文件、废纸篓、应用记录和设置只属于当前浏览器配置里的这个站点，不会同步到其他设备。更换浏览器或站点地址前，请到磁盘工具导出备份，将下载的文件保存在浏览器外，再到新桌面的磁盘工具中恢复。',
  'shell.help.erase.title': '抹掉或重置',
  'shell.help.erase.text':
    '磁盘工具 → 抹掉会用出厂文件替换 Macintosh HD 上的文件，保留应用记录和偏好设置。设置 → Apple 账户 → 退出登录还会删除应用记录、设置和此前的恢复副本。请先备份并关闭其他桌面标签页。两种操作都不会删除已下载的备份或远程服务上的数据。',
  'shell.help.remote.title': '远程数据',
  'shell.help.remote.text':
    '天气和地图会访问外部服务。要查看主机与发送的数据，请打开桌面帮助中的「外部内容」。Aiao Code 从发布方加载。提交 cladue 请求后，已配对的网关会向配置的模型发送提示词、回答和任务中读取的文件内容，可能产生费用。',
  'shell.help.permissions.title': '权限',
  'shell.help.permissions.text':
    '如果浏览器拒绝访问剪贴板，请选中文本，用浏览器或系统的拷贝命令；重试前可在浏览器站点设置中检查权限。导入只把你选定的文件复制到访达，不会授权访问整块硬盘。如果持久存储请求被拒，请保留一份下载的备份。',
  'shell.help.shortcuts.text':
    '如果快捷键被浏览器或系统拦截，可从程序坞打开启动台查找应用，用红色关闭按钮代替 ⌘W，用窗口菜单切换窗口。仅用键盘时，按 Tab 到菜单标题，按回车打开，用方向键选择，按 Esc 退出。'
} satisfies Record<keyof typeof HELP_EN, string>;

export const useHelpI18n = featureCatalog(HELP_EN, HELP_ZH);
