import * as crypto from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';

import { AchieverAsk } from '@src/domain.objects/Achiever/AchieverAsk';

import {
  ASKS_INVENTORY_FILENAME,
  setGoalsDirIgnored,
} from './setGoalsDirIgnored';

/**
 * .what = appends an ask to asks.inventory.jsonl
 * .why = accumulates peer input with content hash for later triage
 * .note = hash is deterministic — same content yields same hash
 */
export const setAsk = async (input: {
  content: string;
  scopeDir: string;
}): Promise<{ ask: AchieverAsk }> => {
  // compute hash from content
  const hash = crypto.createHash('sha256').update(input.content).digest('hex');

  // construct AchieverAsk
  const ask = new AchieverAsk({
    hash,
    content: input.content,
    receivedAt: new Date().toISOString().split('T')[0] ?? '',
  });

  // ensure goals directory found or created
  await fs.mkdir(input.scopeDir, { recursive: true });

  // keep the raw prompts out of git, before the first one lands on disk
  await setGoalsDirIgnored({ scopeDir: input.scopeDir });

  // append ask as JSON line
  const inventoryPath = path.join(input.scopeDir, ASKS_INVENTORY_FILENAME);
  await fs.appendFile(inventoryPath, JSON.stringify(ask) + '\n');

  return { ask };
};
