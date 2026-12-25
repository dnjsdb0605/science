export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 카드 뭉치예요. 모두 한 번씩 나온 뒤에 다시 섞어서, 여러 판을 하면 골고루 나와요. */
export function makeDeck<T>(items: readonly T[]): (count: number, used?: readonly T[]) => T[] {
  const rest: T[] = [];
  return (count, used = []) => {
    const out: T[] = [];
    const next = () => rest.findIndex((x) => !used.includes(x) && !out.includes(x));
    while (out.length < count) {
      if (next() < 0) rest.push(...shuffle(items));
      out.push(...rest.splice(next(), 1));
    }
    return out;
  };
}
