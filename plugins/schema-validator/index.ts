import { validateChatRequest } from '../../packages/schema-client/src/index.ts';

export const schemaValidatorPlugin = {
  id: 'schema-validator',
  version: '1.0.0',
  category: 'contracts',
  validateChat: validateChatRequest,
};
