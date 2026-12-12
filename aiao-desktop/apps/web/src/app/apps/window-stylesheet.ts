/** 同一应用的窗口共享样式请求，失败后移除链接并允许重试。 */
export function windowStylesheet(filename: string): () => Promise<void> {
  let loaded: Promise<void> | undefined;
  return () =>
    (loaded ??= new Promise<void>((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = new URL(filename, document.baseURI).href;
      link.onload = () => resolve();
      link.onerror = () => {
        link.remove();
        reject(new Error(`Could not load ${filename}`));
      };
      document.head.prepend(link);
    }).catch((error: unknown) => {
      loaded = undefined;
      throw error;
    }));
}
