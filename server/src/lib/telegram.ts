import { config } from '../config';

/** Best effort: the message is already stored, so a Telegram outage must not fail the request. */
export async function notifyTelegram(text: string): Promise<void> {
  const { token, chatId } = config.telegram;
  if (!token || !chatId) return;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Plain text on purpose: visitor input must not be parsed as Markdown.
      body: JSON.stringify({ chat_id: chatId, text: text.slice(0, 4000) }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`Telegram responded with ${res.status}`);
  } catch (error) {
    console.error('Telegram request failed:', (error as Error).name);
  }
}
