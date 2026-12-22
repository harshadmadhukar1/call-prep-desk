import { ACCOUNTS } from './accounts.mjs';

const DAY = 86_400_000;
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

export const TOOLS = [
  {
    name: 'list_accounts',
    description: 'List every account with its stage, last contact and next step.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'get_account',
    description: 'Get the notes and open questions for one account. The name may be partial, such as "north".',
    inputSchema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'overdue_follow_ups',
    description: 'List accounts whose next step is past its due date, most overdue first. Dates are computed by the server.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
  },
];

// Returns { data } or { error }. The date math happens here so the model never has to guess "today".
export function runTool(name, args = {}, today = new Date().toISOString().slice(0, 10), accounts = ACCOUNTS) {
  if (name === 'list_accounts') {
    return { data: accounts.map(({ notes, openQuestions, ...summary }) => summary) };
  }
  if (name === 'get_account') {
    const query = typeof args.name === 'string' ? args.name.trim().toLowerCase() : '';
    if (!query) return { error: 'Give an account name.' };
    const found = accounts.filter((a) => a.name.toLowerCase().includes(query));
    if (found.length === 1) return { data: { ...found[0], daysSinceContact: daysBetween(found[0].lastContact, today) } };
    const names = (found.length ? found : accounts).map((a) => a.name).join(', ');
    return { error: found.length ? `More than one match: ${names}. Ask which one.` : `No account matches "${args.name}". Accounts: ${names}.` };
  }
  if (name === 'overdue_follow_ups') {
    const data = accounts
      .map((a) => ({ name: a.name, stage: a.stage, nextStep: a.nextStep, daysOverdue: daysBetween(a.nextStepDue, today) }))
      .filter((a) => a.daysOverdue > 0)
      .sort((a, b) => b.daysOverdue - a.daysOverdue);
    return { data };
  }
  return { error: `Unknown tool ${name}` };
}
