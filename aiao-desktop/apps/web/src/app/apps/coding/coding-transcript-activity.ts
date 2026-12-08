import { booleanAttribute, Component, computed, input } from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { CodingReplyText } from './coding-reply-text';
import { transcriptBlocks, type CodingToolCall, type CodingTranscript } from './coding-transcript';

const toolLabels = new Map([
  ['AskUserQuestion', 'apps.coding.toolAsk'],
  ['mcp__workspace__list_files', 'apps.coding.toolList'],
  ['mcp__workspace__read_file', 'apps.coding.toolRead'],
  ['mcp__workspace__write_file', 'apps.coding.toolWrite'],
  ['mcp__workspace__create_file', 'apps.coding.toolCreate'],
  ['mcp__workspace__check_script', 'apps.coding.toolCheck']
]);

@Component({
  selector: 'app-coding-transcript-activity',
  imports: [CodingReplyText],
  templateUrl: './coding-transcript-activity.html',
  styleUrl: './coding-transcript-activity.scss'
})
export class CodingTranscriptActivity {
  protected readonly i18n = useCodingI18n();
  protected readonly toolStatusLabels = {
    toolRunning: 'apps.coding.toolRunning',
    toolDone: 'apps.coding.toolDone',
    toolFailed: 'apps.coding.toolFailed',
    toolInterrupted: 'apps.coding.toolInterrupted'
  } satisfies Record<CodingToolCall['status'], string>;
  protected readonly blocks = computed(() => transcriptBlocks(this.content()));
  readonly view = input.required<'normal' | 'thinking' | 'verbose'>();
  readonly content = input.required<CodingTranscript>();
  readonly historical = input(false, { transform: booleanAttribute });

  protected toolLabel(name: string): string {
    const key = toolLabels.get(name);
    return key ? this.i18n.t(key) : name;
  }
}
