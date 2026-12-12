import { Directive, ElementRef, inject } from '@angular/core';
import { Switch } from '@ui-sdk/angular/switch';

@Directive({
  selector: 'button[appSwitch]',
  hostDirectives: [{ directive: Switch, inputs: ['checked: appSwitch'], outputs: ['checkedChange: appSwitchChange'] }],
  host: { class: 'sw', tabindex: '0', '[class.on]': 'state().checked', '(keydown.enter)': 'enter($event)' }
})
export class ToggleSwitch {
  private readonly button = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;
  protected readonly state = inject(Switch).state;

  protected enter(event: Event): void {
    event.preventDefault();
    this.button.click();
  }
}
