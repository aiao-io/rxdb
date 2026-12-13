import config from '../../app.config.json' with { type: 'json' };
import type { StorefrontConfig } from '../app/app-config.types';

export type { StorefrontConfig, StorefrontLocaleConfig } from '../app/app-config.types';

/**
 * 全栈用例的构建（`build-e2e`）换上的配置：定时自动同步的周期缩到 5 秒，用例里「一个定时周期之内」不必等满 60 秒。
 * 其余与正式配置相同；正式产物不含本文件。
 */
export const appConfig: StorefrontConfig = { ...config, syncIntervalSeconds: 5 };
