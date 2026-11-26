(function (root) {
  'use strict';
  function words(value) {
    return String(value).normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g, 'е').match(/[\p{L}\p{N}]+/gu) || [];
  }
  function search(entries, query, limit = 10) {
    const queryWords = [...new Set(words(query))];
    if (!queryWords.length) return [];
    return entries.map((entry, order) => {
      const titleWords = new Set(words(entry.title));
      const allWords = new Set([...titleWords, ...words(entry.description || '')]);
      const matches = queryWords.every(word => allWords.has(word));
      return { entry, order, matches, score: queryWords.filter(word => titleWords.has(word)).length };
    }).filter(result => result.matches).sort((a, b) => b.score - a.score || a.order - b.order).slice(0, limit).map(result => result.entry);
  }
  const api = Object.freeze({ words, search });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RedisSearch = api;
})(typeof window !== 'undefined' ? window : null);
