import type { BuiltinDesktopAppId } from '../../services/desktop-apps';
import type { StoreCategory } from './app-store-sections';

interface StoreCredit {
  readonly name: string;
  readonly key: string;
  readonly url: string;
}

interface StoreListing {
  readonly id: BuiltinDesktopAppId;
  readonly category: StoreCategory;
  readonly preview: readonly [width: number, height: number];
  readonly credits: readonly StoreCredit[];
}

const angular = { name: 'Angular', key: 'angular', url: 'https://github.com/angular/angular' };

export const STORE_LISTINGS = [
  {
    id: 'notes',
    preview: [940, 600],
    category: 'work',
    credits: [
      { name: 'Tiptap', key: 'tiptap', url: 'https://github.com/ueberdosis/tiptap' },
      { name: 'ProseMirror', key: 'prosemirror', url: 'https://github.com/ProseMirror/prosemirror' }
    ]
  },
  {
    id: 'freeform',
    preview: [860, 600],
    category: 'create',
    credits: [
      { name: 'Plait', key: 'plait', url: 'https://github.com/worktile/plait' },
      { name: 'Drawnix', key: 'drawnix', url: 'https://github.com/plait-board/drawnix' }
    ]
  },
  {
    id: 'vscode',
    preview: [1180, 740],
    category: 'develop',
    credits: [
      { name: 'Monaco Editor', key: 'monaco', url: 'https://github.com/microsoft/monaco-editor' },
      { name: 'Monaco VS Code API', key: 'vscodeApi', url: 'https://github.com/CodinGame/monaco-vscode-api' },
      { name: 'Dockview', key: 'dockview', url: 'https://github.com/dockview/dockview' },
      { name: 'xterm.js', key: 'xterm', url: 'https://github.com/xtermjs/xterm.js' }
    ]
  },
  {
    id: 'photos',
    preview: [1060, 700],
    category: 'create',
    credits: [angular, { name: 'Wikimedia Commons', key: 'commons', url: 'assets/photos/CREDITS.txt' }]
  },
  {
    id: 'saltline',
    preview: [1120, 700],
    category: 'play',
    credits: [{ name: 'Three.js', key: 'three', url: 'https://github.com/mrdoob/three.js' }]
  },
  {
    id: 'reminders',
    preview: [760, 540],
    category: 'work',
    credits: [angular]
  }
] as const satisfies readonly StoreListing[];

export type CuratedListing = (typeof STORE_LISTINGS)[number];
export type StoreAppId = CuratedListing['id'];
