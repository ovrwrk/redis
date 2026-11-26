const test = require('node:test');
const assert = require('node:assert/strict');
const { words, search } = require('../search.js');
const entries = [
  { title: 'Онлайн-запись', description: 'Выбор мастера и времени', target: 'booking' },
  { title: 'Тарифы', description: 'Цена приложения и оплата за месяц', target: 'prices' },
  { title: 'Приём платежей в MAX', description: 'Оплата картой и через СБП', target: 'payments' },
  { title: 'МойСклад', description: 'Каталог товаров и остатки', target: 'stock' },
  { title: 'Напоминания', description: 'Онлайн-запись и повторные визиты', target: 'reminders' }
];
test('whole word: no substring or prefix matches', () => {
  assert.deepEqual(search(entries, 'тариф'), []);
  assert.deepEqual(search(entries, 'тари'), []);
  assert.deepEqual(search(entries, 'склад'), []);
  assert.equal(search(entries, 'ТАРИФЫ')[0].target, 'prices');
  assert.equal(search(entries, 'МойСклад')[0].target, 'stock');
});
test('Russian punctuation, case and е/ё are handled consistently', () => {
  assert.equal(search(entries, '«ПРИЕМ»')[0].target, 'payments');
  assert.equal(search(entries, 'сбп!')[0].target, 'payments');
  assert.deepEqual(words('MAX, онлайн-запись; 54-ФЗ.'), ['max', 'онлайн', 'запись', '54', 'фз']);
});
test('every query word must occur, independently of word order', () => {
  assert.equal(search(entries, 'мастера запись')[0].target, 'booking');
  assert.deepEqual(search(entries, 'мастера тарифы'), []);
  assert.equal(search(entries, 'оплата месяц')[0].target, 'prices');
});
test('title matches rank above description matches', () => {
  assert.deepEqual(search(entries, 'запись').map(x => x.target), ['booking', 'reminders']);
});
test('empty and punctuation-only input do not suggest unrelated entries', () => {
  assert.deepEqual(search(entries, '   '), []);
  assert.deepEqual(search(entries, '?!—'), []);
});
test('duplicate words and limits are stable', () => {
  assert.equal(search(entries, 'запись запись', 1).length, 1);
  assert.equal(search(entries, 'запись запись', 1)[0].target, 'booking');
});
