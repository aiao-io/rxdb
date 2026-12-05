import { addAbortListener } from 'node:events';

const deny = message => ({ behavior: 'deny', message });

/** 只允许把用户的回答填回原问题；不授予工具、目录或持久规则。 */
export function questionPermission(ask, turnSignal, timeoutMs = 60_000) {
  return async (tool, input, { signal }) => {
    if (tool !== 'AskUserQuestion') return deny('Tool not enabled');
    const { answers, refusal } = await waitForDecision(
      stop => ask(input.questions, stop),
      signal,
      turnSignal,
      timeoutMs
    );
    if (refusal) return deny(refusal);
    try {
      const valid = input.questions.every(
        ({ question }) => Object.hasOwn(answers, question) && typeof answers[question] === 'string'
      );
      if (!valid) return deny('Answer missing');
      return {
        behavior: 'allow',
        updatedInput: {
          questions: input.questions,
          answers: Object.fromEntries(input.questions.map(({ question }) => [question, answers[question]]))
        }
      };
    } catch {
      return deny('Question unavailable');
    }
  };
}

export async function waitForDecision(request, signal, turnSignal, timeoutMs = 60_000) {
  const deadline = AbortSignal.timeout(timeoutMs);
  const stop = AbortSignal.any([signal, turnSignal, deadline]);
  if (stop.aborted) return { refusal: 'Question cancelled' };
  const cancelled = Promise.withResolvers();
  const listener = addAbortListener(stop, () => cancelled.resolve(null));
  try {
    const answers = await Promise.race([request(stop), cancelled.promise]);
    if (deadline.aborted) return { refusal: 'Question timed out' };
    if (stop.aborted || !answers) return { refusal: 'User declined the question' };
    return { answers };
  } catch {
    return { refusal: 'Question unavailable' };
  } finally {
    listener[Symbol.dispose]();
  }
}
