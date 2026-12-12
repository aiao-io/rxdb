import { Component, computed, input, output } from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';

export interface CheckoutVersion {
  readonly head: string;
  readonly upstream: string | null;
}

export function checkoutVersionKey(remote: string, local: CheckoutVersion | null | undefined): string {
  if (local === undefined) return 'apps.coding.checkoutHeadLoading';
  if (local === null) return 'apps.coding.checkoutHeadUnavailable';
  if (remote === local.head || remote === local.upstream) return 'apps.coding.commitIntegrated';
  return local.upstream ? 'apps.coding.commitDiffers' : 'apps.coding.commitUnverified';
}

@Component({
  selector: 'app-coding-file-checkout',
  templateUrl: './coding-file-checkout.html',
  styleUrl: './coding-file-checkout.scss'
})
export class CodingFileCheckout {
  protected readonly i18n = useCodingI18n();
  protected readonly versionKey = computed(() => checkoutVersionKey(this.remoteHead(), this.local()));

  readonly remoteHead = input.required<string>();
  readonly local = input<CheckoutVersion | null>();
  readonly checkoutRequested = output<void>();
}
