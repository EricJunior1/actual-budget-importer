import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { ghanaWalletParser } from '../src/parsers/ghana-wallet-parser.js';

const fixture = (name: string) => readFile(new URL('./fixtures/ghana/' + name + '-statement.pdf', import.meta.url));

describe('Ghana wallet PDF', () => {
  it('preserves order and includes fees in the signed movement exactly once', async () => {
    const rows = await ghanaWalletParser.parse(await fixture('wallet'));
    expect(rows).toHaveLength(25);
    expect(rows[0]).toEqual({ position: 0, date: '01-10-2026', description: 'DEPOSIT', amountCents: 20000 });
    expect(rows[1]).toEqual({ position: 1, date: '02-10-2026', description: 'TRANSFER', amountCents: -587 });
    expect(rows.map(r => r.position)).toEqual(Array.from({ length: 25 }, (_, i) => i));
    expect(rows.reduce((sum, row) => sum + row.amountCents, 0)).toBe(130508);
  });
  it.each(['momo', 'bank'])('rejects incomplete or unrelated %s tables', async name => {
    await expect(ghanaWalletParser.parse(await fixture(name))).rejects.toThrow(/wallet/);
  });
});
