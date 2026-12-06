import { createTraceparent } from '../../packages/proto-client/src/index.ts';

export const protoContractsPlugin = {
  id: 'proto-contracts',
  version: '1.0.0',
  category: 'contracts',
  ensureTraceparent: (incoming?: string): string => createTraceparent(incoming),
};
