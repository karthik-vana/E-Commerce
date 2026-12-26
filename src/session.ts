import { catalog, type Question, type Answer } from "./catalog.ts";
import { privateText } from "./engine.ts";
export type Turn = { q: Question; a: Answer; vote?: number };
export type Chat = { id: string; turns: Turn[] };
export type Store = {
  chats: Chat[];
  saved: string[];
  compare: string[];
  dark: boolean;
  style: Question["style"];
  language: Question["language"];
  cloud: boolean;
  remember: boolean;
};
export const fresh: Store = {
  chats: [],
  saved: [],
  compare: [],
  dark: false,
  style: "Friendly",
  language: "Auto",
  cloud: false,
  remember: true,
};
// Keep legacy demonstration IDs isolated. Never map them to a real product.
export const key = "shopmind.brands.v1";
export function eraseDeviceData() {
  localStorage.removeItem(key);
  localStorage.removeItem("shopmind.v3");
}
export function load(): Store {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    if (!data) return fresh;
    const check = (s: string) => catalog.some((p) => p.id === s);
    return {
      ...fresh,
      ...data,
      saved: data.saved.filter(check),
      compare: data.compare.filter(check).slice(0, 3),
      chats: data.chats.filter(
        (chat: Chat) =>
          chat.turns.length &&
          chat.turns.every(
            (t) =>
              typeof t.q.query === "string" &&
              typeof t.a.text === "string" &&
              t.a.ids.every(check),
          ),
      ),
    };
  } catch {
    return fresh;
  }
}
export function persist(s: Store) {
  const chats = s.remember
    ? s.chats
        .map((c) => ({
          ...c,
          turns: c.turns
            .filter((t) => !privateText(t.q.query))
            .map((t) => ({ ...t, q: { ...t.q, history: [] } })),
        }))
        .filter((c) => c.turns.length)
    : [];
  localStorage.setItem(key, JSON.stringify({ ...s, chats }));
}
export async function ask(
  q: Question,
  signal: AbortSignal,
  delta: (s: string) => void,
) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(q),
    signal: AbortSignal.any([signal, AbortSignal.timeout(18000)]),
  });
  if (res.status === 429)
    throw Error("Too many requests. Wait one minute and try again.");
  if (!res.ok || !res.body)
    throw Error("Assistant unavailable. Retry or browse the catalog.");
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    pending += value;
    const lines = pending.split("\n");
    pending = lines.pop()!;
    for (const line of lines) {
      const event = JSON.parse(line);
      if (event.delta) delta(event.delta);
      if (event.answer) {
        if (
          !Array.isArray(event.answer.ids) ||
          event.answer.ids.some(
            (id: unknown) => !catalog.some((p) => p.id === id),
          )
        )
          throw Error("Catalog version mismatch");
        return event.answer as Answer;
      }
    }
  }
  throw Error("Response interrupted. Retry your message.");
}
