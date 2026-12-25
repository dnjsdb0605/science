/** 받침이 있으면 앞의 것, 없으면 뒤의 것을 붙여요: josa('두부', '을', '를') → 두부를 */
export const josa = (word: string, withEnd: string, without: string): string =>
  word + ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? withEnd : without);
