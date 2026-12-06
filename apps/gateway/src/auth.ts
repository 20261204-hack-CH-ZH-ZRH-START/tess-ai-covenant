import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import type { CovenantConfig } from './config.ts';

export interface AuthVerificationResult {
  readonly authorized: boolean;
  readonly principal: string;
  readonly reason?: string;
}

function timingSafeCompare(expected: string, actual: string): boolean {
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(actual, 'utf8');
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyGatewayAuth(req: IncomingMessage, config: CovenantConfig): AuthVerificationResult {
  const authHeader = req.headers.authorization;
  if (config.authMode === 'optional-local' && !authHeader) {
    return { authorized: true, principal: 'local-demo-pharmacist' };
  }
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { authorized: false, principal: 'anonymous', reason: 'Missing Bearer authorization header' };
  }
  const providedToken = authHeader.slice('Bearer '.length).trim();
  if (!timingSafeCompare(config.gatewayToken, providedToken)) {
    return { authorized: false, principal: 'anonymous', reason: 'Invalid gateway token' };
  }
  return { authorized: true, principal: 'authenticated-pharmacist' };
}
