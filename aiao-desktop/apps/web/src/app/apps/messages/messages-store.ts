import { computed, inject, Service } from '@angular/core';

import { I18N } from '@aiao/rxdb-i18n-angular';

import { DesktopData } from '../../data/desktop-data';
import { ALL_ROWS, liveQuery } from '../../data/live-query';
import { time12Plain } from '../../shared/format';
import { LocalMessage, MessageSaveError } from './message-drafts';
import { buildChats, LOCAL_ASSISTANT } from './messages-model';
import { ChatMessage, ChatThread } from './messages.entities';

/** 某个会话里的全部消息。 */
const inThread = (threadId: string) => ({
  combinator: 'and' as const,
  rules: [{ field: 'threadId' as const, operator: '=' as const, value: threadId }]
});

/**
 * 信息的会话与消息：读是两条活查询拼成的会话列表，写是追加消息和新建会话。
 * 不带状态，由每个信息窗口各提供一份；所有窗口读写的都是库里同一份数据。
 */
@Service({ autoProvided: false })
export class MessagesStore {
  private readonly data = inject(DesktopData);
  private readonly i18n = inject(I18N);
  private readonly threads = liveQuery(
    () => ChatThread.findAll({ where: ALL_ROWS, orderBy: [{ field: 'position', sort: 'asc' }] }),
    [],
    ChatThread
  );
  private readonly lines = liveQuery(
    () => ChatMessage.findAll({ where: ALL_ROWS, orderBy: [{ field: 'position', sort: 'asc' }] }),
    [],
    ChatMessage
  );

  /** 助手固定排在顶部，其余会话按创建顺序排列。 */
  readonly chats = computed(() => {
    const threads = this.threads();
    const assistant = threads.find(thread => thread.id === LOCAL_ASSISTANT.id);
    return buildChats([assistant ?? LOCAL_ASSISTANT, ...threads.filter(thread => thread !== assistant)], this.lines());
  });

  /** 按稳定 ID 追加本地记录，重试不会重复插入，不产生任何远程发送。 */
  append(message: LocalMessage): Promise<void> {
    return this.appendLine({ ...message, sender: 'me' });
  }

  async assistantHistory() {
    const repository = await this.data.repository(ChatMessage);
    const lines = await repository.find({
      where: inThread(LOCAL_ASSISTANT.id),
      orderBy: [{ field: 'position', sort: 'desc' }],
      limit: 48
    });
    const last = lines[0];
    if (last?.sender !== 'me') return;
    return { promptId: last.id, lines: lines.toReversed().map(line => ({ from: line.sender, text: line.text })) };
  }

  appendReply(promptId: ChatMessage['id'], text: string): Promise<void> {
    return this.appendLine({ id: crypto.randomUUID(), threadId: LOCAL_ASSISTANT.id, sender: 'them', text }, promptId);
  }

  /** 新建一个空会话（像 ⌘N 那样），排在列表最前面；返回新会话的编号。 */
  create(): Promise<string> {
    return this.data.transaction(async executor => {
      const threads = executor.getRepository(ChatThread);
      const [first] = await threads.find({ where: ALL_ROWS, orderBy: [{ field: 'position', sort: 'asc' }], limit: 1 });
      const thread = await threads.create(
        this.data.instantiate(ChatThread, {
          name: 'Local Conversation',
          color: '#8e8e93',
          timeLabel: time12Plain(new Date()),
          isGroup: false,
          position: first ? first.position - 1 : 0
        })
      );
      return thread.id;
    });
  }

  /** 删除一段会话和它的全部消息；找不到这个会话就抛错。 */
  remove(threadId: string): Promise<void> {
    return this.data.transaction(async executor => {
      const threads = executor.getRepository(ChatThread);
      const [thread] = await threads.find({
        where: { combinator: 'and', rules: [{ field: 'id', operator: '=', value: threadId }] },
        limit: 1
      });
      if (!thread) throw new Error(`Conversation not found: ${threadId}`);
      const messages = executor.getRepository(ChatMessage);
      const lines = await messages.find({ where: inThread(threadId) });
      for (const line of lines) await messages.remove(line);
      await threads.remove(thread);
    });
  }

  private appendLine(message: LocalMessage & Pick<ChatMessage, 'sender'>, replyTo?: string): Promise<void> {
    return this.data.transaction(async executor => {
      const threads = executor.getRepository(ChatThread);
      const [existingThread] = await threads.find({
        where: { combinator: 'and', rules: [{ field: 'id', operator: '=', value: message.threadId }] },
        limit: 1
      });
      const messages = executor.getRepository(ChatMessage);
      const [last] = await messages.find({
        where: inThread(message.threadId),
        orderBy: [{ field: 'position', sort: 'desc' }],
        limit: 1
      });
      if (replyTo && (!existingThread || last?.id !== replyTo)) return;
      const thread =
        existingThread ??
        (message.threadId === LOCAL_ASSISTANT.id ?
          await threads.create(this.data.instantiate(ChatThread, LOCAL_ASSISTANT))
        : undefined);
      if (!thread) throw new MessageSaveError('missing', key => this.i18n.t(key));
      const [existing] = await messages.find({
        where: { combinator: 'and', rules: [{ field: 'id', operator: '=', value: message.id }] },
        limit: 1
      });
      if (existing) {
        if (
          existing.threadId !== message.threadId ||
          existing.text !== message.text ||
          existing.sender !== message.sender
        )
          throw new MessageSaveError('conflict', key => this.i18n.t(key));
        return;
      }
      await messages.create(
        this.data.instantiate(ChatMessage, {
          ...message,
          position: last ? last.position + 1 : 0
        })
      );
      await threads.update(thread, { timeLabel: time12Plain(new Date()) });
    });
  }
}
