import { type RxDB } from '@aiao/rxio';
import { provideRxDB, type RxDBInput } from '@aiao/rxio-vue';
import { defineComponent, h, type Component } from 'vue';

export const createRxDBProviderHarness = (database: RxDBInput<RxDB>, child: Component): Component =>
  defineComponent({
    setup() {
      provideRxDB(database);
      return () => h(child);
    }
  });
