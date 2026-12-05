import { Component, input, output } from '@angular/core';
import { Button } from '@ui-sdk/angular/button';
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from '@ui-sdk/angular/dialog';
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from '@ui-sdk/angular/slider';
import { Switch, SwitchThumb } from '@ui-sdk/angular/switch';
import { useLocalChatI18n } from './local-chat-catalog';
import type { LocalChatOptions } from './local-chat-session';

@Component({
  selector: 'app-local-chat-settings',
  imports: [
    Button, Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle,
    Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, Switch, SwitchThumb
  ],
  templateUrl: './local-chat-settings.html',
  styleUrl: './local-chat-settings.scss'
})
export class LocalChatSettings {
  protected readonly i18n = useLocalChatI18n();
  protected readonly fields = [
    { key: 'temperature', label: 'localChat.temperature', min: 0, max: 2, step: 0.1 },
    { key: 'topP', label: 'localChat.topP', min: 0.05, max: 1, step: 0.05 },
    { key: 'maxTokens', label: 'localChat.maxTokens', min: 64, max: 2048, step: 64 }
  ] as const;

  readonly open = input.required<boolean>();
  readonly trigger = input.required<HTMLElement>();
  readonly openChange = output<boolean>();
  readonly modelName = input.required<string>();
  readonly supportsThinking = input.required<boolean>();
  readonly options = input.required<Readonly<LocalChatOptions>>();
  readonly optionsChange = output<LocalChatOptions>();

  protected sampling(key: (typeof this.fields)[number]['key'], value: number | number[]): void {
    if (typeof value === 'number') this.optionsChange.emit({ ...this.options(), [key]: value });
  }

  protected thinking(value: boolean): void {
    this.optionsChange.emit({ ...this.options(), thinking: value });
  }
}
