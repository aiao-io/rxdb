import { Component } from '@angular/core';
import { externalSourceKey, useExternalContentI18n } from '../../i18n/external-content-catalog';

import {
  EXTERNAL_CONTENT,
  EXTERNAL_CONTENT_NOTICE,
  EXTERNAL_TRIGGERS,
  LINK_ONLY_HOSTS
} from '../../shared/external-content';

/**
 * 「桌面帮助 ▸ 外部内容」：外网内容的说明页（ADESK-US-007）。
 * 内容全部来自 `shared/external-content.ts` 的清单，页面自己不请求任何外网资源，所以拦截外网时照样打得开。
 *
 * 稳定的钩子供冒烟定位：容器 `data-external-content`（`data-external-count` 是清单的条数），
 * 每行 `data-external-host` 加 `data-external-trigger`，行内的 `data-external-purpose`、`data-external-sends`、
 * `data-external-apps`，统一说明 `data-external-notice`，只是链接的主机 `data-link-host`。
 */
@Component({
  selector: 'app-external-content',
  host: { style: 'display: contents' },
  template: `
    <div class="ec selectable" [attr.data-external-count]="entries.length" data-external-content>
      <h2>{{ i18n.t('shell.help.externalContent.externalContentTitle') }}</h2>
      <h3>{{ i18n.t('shell.help.externalContent.localSources') }}</h3>
      <p>{{ i18n.t('shell.help.externalContent.localSourcesNote') }}</p>
      <h3>{{ i18n.t('shell.help.externalContent.externalHosts') }}</h3>
      @for (key of noticeKeys; track key) {
        <p data-external-notice>{{ i18n.t(key) }}</p>
      }
      <dl class="ec-legend">
        @for (trigger of triggers; track trigger) {
          <dt>{{ i18n.t(sourceKey(trigger, 'label')) }}</dt>
          <dd>{{ i18n.t(sourceKey(trigger, 'meaning')) }}</dd>
        }
      </dl>
      <ul class="ec-list">
        @for (entry of entries; track entry.host) {
          <li class="ec-row" [attr.data-external-host]="entry.host" [attr.data-external-trigger]="entry.trigger">
            <div class="ec-head">
              <b>{{ entry.host }}</b>
              <span class="ec-tag" [class.open]="entry.trigger === 'on-open'">{{
                i18n.t(sourceKey(entry.trigger, 'label'))
              }}</span>
            </div>
            <p data-external-purpose>{{ i18n.t(sourceKey(entry.host, 'purpose')) }}</p>
            <p class="ec-line">
              <span class="ec-k">{{ i18n.t('shell.help.externalContent.sends') }}</span>
              <span data-external-sends>{{ i18n.t(sourceKey(entry.host, 'sends')) }}</span>
            </p>
            <p class="ec-line">
              <span class="ec-k">{{ i18n.t('shell.help.externalContent.when') }}</span>
              <span>{{ i18n.t(sourceKey(entry.host, 'when')) }}</span>
            </p>
            <p class="ec-line">
              <span class="ec-k">{{ i18n.t('shell.help.externalContent.usedBy') }}</span>
              <span data-external-apps>{{ appsLabel(entry.apps) }}</span>
            </p>
          </li>
        }
      </ul>
      <h3>{{ i18n.t('shell.help.externalContent.sitesOpenInSafari') }}</h3>
      <p data-external-safari-sites>{{ i18n.t(sourceKey('safari', 'sites')) }}</p>
      <h3>{{ i18n.t('shell.help.externalContent.linkSources') }}</h3>
      <p>{{ i18n.t('shell.help.externalContent.linkSourcesNote') }}</p>
      <ul class="ec-links">
        @for (link of linkOnly; track link.host) {
          <li [attr.data-link-host]="link.host">
            <b>{{ link.host }}</b>
            <span>{{ i18n.t(sourceKey(link.host, 'reason')) }}</span>
          </li>
        }
      </ul>
    </div>
  `
})
export class ExternalContentPage {
  protected readonly i18n = useExternalContentI18n();
  protected readonly entries = EXTERNAL_CONTENT;
  protected readonly sourceKey = externalSourceKey;
  protected readonly noticeKeys = EXTERNAL_CONTENT_NOTICE.map((_, index) => externalSourceKey('notice', index));
  protected readonly triggers = Object.keys(EXTERNAL_TRIGGERS);
  protected readonly linkOnly = LINK_ONLY_HOSTS;

  protected appsLabel(keys: readonly string[]): string {
    return keys.map(key => this.i18n.t(key)).join(this.i18n.t('shell.help.externalContent.appSeparator'));
  }
}
