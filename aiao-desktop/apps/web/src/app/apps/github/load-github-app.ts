import type { AppLoader } from '../../services/desktop-apps';

import { windowStylesheet } from '../window-stylesheet';

const loadStyles = windowStylesheet('github.css');

/** 脚本与样式都就绪后才挂载窗口，多个窗口共用同一份样式。 */
export const loadGithubApp: AppLoader = () =>
  Promise.all([import('./github'), loadStyles()]).then(([module]) => module.GithubApp);
