/** 本机媒体读写错误，保留调用方使用的错误码。 */
export class LocalMediaError extends Error {
  constructor(
    readonly code: 'unavailable' | 'locked' | 'conflict' | 'corrupt' | 'write_failed' | 'incompatible',
    message: string
  ) {
    super(message);
    this.name = 'LocalMediaError';
  }
}

/** 原图缺失、不可读或与已确认的文件身份不符。 */
export class LocalImageSourceError extends LocalMediaError {}
