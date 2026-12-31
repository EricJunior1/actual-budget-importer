import { auditRunningBalances, importPdf } from '@ericjunior1/statement-importer';
import type { BankParser } from './bank-parser.js';

/** Only the balance-before/after layout. Never invent a transaction to close a gap. */
export const ghanaWalletParser: BankParser = {
  id: 'ghana-wallet',
  name: 'Mobile money (before and after balances)',
  countryCode: 'GH',
  countryName: 'Ghana',
  async parse(pdf) {
    const result = await importPdf(pdf);
    if (!result.derivedAmounts || result.errors.length || !result.parsed.length) {
      throw new Error('Expected a complete wallet table with before and after balances.');
    }
    if (result.parsed.length > 1 && auditRunningBalances(result.parsed).status !== 'balanced') {
      throw new Error('Could not verify consecutive wallet balances.');
    }
    return result.parsed.map((row, position) => {
      const amountCents = Number(row.signedAmountMinor);
      if (!Number.isSafeInteger(amountCents)) throw new Error('Wallet amount exceeds the supported range.');
      return {
        position,
        date: row.localDate.split('-').reverse().join('-'),
        description: row.description,
        amountCents,
      };
    });
  },
};
