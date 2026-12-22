import test from 'node:test';
import assert from 'node:assert/strict';
import { runTool } from './tools.mjs';

test('overdue follow-ups are sorted, and future ones are left out', () => {
  const { data } = runTool('overdue_follow_ups', {}, '2026-12-23');
  assert.deepEqual(data.map((a) => [a.name, a.daysOverdue]), [['Harbor Freightways', 13], ['Northwind Labs', 8]]);
});

test('a step due today is not overdue', () => {
  assert.equal(runTool('overdue_follow_ups', {}, '2026-12-10').data.length, 0);
});

test('a partial name finds one account', () => {
  assert.equal(runTool('get_account', { name: 'north' }, '2026-12-23').data.daysSinceContact, 15);
});

test('unknown, vague and empty names give an error the model can act on', () => {
  assert.match(runTool('get_account', { name: 'acme' }).error, /No account matches/);
  assert.match(runTool('get_account', { name: 'i' }).error, /More than one match/);
  assert.match(runTool('get_account', {}).error, /Give an account name/);
});

test('the list view keeps private notes out', () => {
  assert.equal(runTool('list_accounts').data[0].notes, undefined);
});
