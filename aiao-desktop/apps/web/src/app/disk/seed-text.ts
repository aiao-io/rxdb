import { PdfDocument } from './formats/pdf';

/* 内置磁盘里文本文件的内容。代码文件用 String.raw 保留反斜杠，内容里不能出现反引号与 `${`。 */

export const PRASENX_TXT = String.raw`prasenx.txt

Scratchpad. Everything on this Mac is a real file now: this note lives in the
browser's origin private file system (OPFS), and Terminal sees the same disk.

Try it in Terminal:

  cd ~/Desktop
  cat prasenx.txt
  echo "hello from the shell" > hello.txt     # shows up on the desktop
  open hello.txt                             # opens in TextEdit
  mv hello.txt ~/Documents/

This week
- Finish the shadow pass for unfocused windows (Documents/Writing/shadow-notes.md).
- Record a cleaner aurora-synth demo and drop it in ~/Music.
- Review the motion audit before Friday (Documents/Specs/motion-audit.pdf).

Links
https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system
https://vivari.run
`;

export const DESKTOP_WEB_INDEX = String.raw`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>desktop-web</title>
    <style>
      :root {
        color-scheme: light dark;
        font: 13px/1.45 -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif;
      }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: linear-gradient(160deg, #2d7ea8, #9fdcef 55%, #ffd9a0);
      }
      .window {
        width: min(640px, 90vw);
        border-radius: 12px;
        overflow: hidden;
        background: rgb(250 250 252 / 0.82);
        backdrop-filter: blur(30px) saturate(1.6);
        box-shadow:
          0 0 0 0.5px rgb(0 0 0 / 0.22),
          0 1px 2px rgb(0 0 0 / 0.12),
          0 12px 32px rgb(0 0 0 / 0.18),
          0 40px 80px rgb(0 0 0 / 0.12);
      }
      .titlebar {
        display: flex;
        gap: 8px;
        align-items: center;
        height: 28px;
        padding: 0 12px;
      }
      .titlebar i {
        width: 12px;
        height: 12px;
        border-radius: 50%;
      }
      main {
        padding: 8px 28px 28px;
      }
    </style>
  </head>
  <body>
    <div class="window">
      <div class="titlebar">
        <i style="background: #ff5f57"></i><i style="background: #febc2e"></i><i style="background: #28c840"></i>
      </div>
      <main>
        <h1>desktop-web</h1>
        <p>A desktop that runs in a browser tab.</p>
      </main>
    </div>
  </body>
</html>
`;

export const ON_RESTRAINT_MD = String.raw`# On restraint

Most interface problems are solved by taking something away.

A gradient that cannot hold sixty frames is worse than no gradient, because a
dropped frame is louder than any colour. A shadow with six layers reads as
mud; four layers, each with one job, read as depth. A menu that animates for
half a second feels slow even when the machine is fast.

The test I keep coming back to: if the effect were removed tomorrow, would
anyone file a bug? If not, it was decoration, and decoration has a cost that
is paid on every frame.

Restraint is not minimalism. It is deciding, for every element, what it is
for, and letting it do only that.
`;

export const INTERFACE_GUIDELINES: PdfDocument = {
  title: 'Interface Guidelines',
  subtitle: 'Revision 4 · July 2026',
  sections: [
    {
      title: '1 · Materials',
      text: 'Chrome is a material, not a colour. Every bar, sidebar and tray samples what sits behind it — blur, then saturate, then tint. Opacity alone always reads as a sticker pasted on the window.'
    },
    {
      title: '2 · Depth',
      text: "Four shadow layers: a hairline for the edge, a contact shadow so it doesn't float, a body, and an ambient spill. Unfocused windows drop the outer two and lighten the rest."
    },
    {
      title: '3 · Motion',
      text: 'Menus in 130ms, panels in 300ms, nothing past 350ms. Ease out harder than you ease in — the arrival is what the eye judges.'
    },
    {
      title: '4 · Pointer',
      text: 'The arrow is the default state and it stays the arrow over buttons. A hand means "this navigates". A hand on everything means nothing.'
    },
    {
      title: '5 · Restraint',
      text: 'If an effect cannot hold sixty frames, remove the effect. A dropped frame is more visible than any gradient you were trying to render.'
    }
  ]
};
