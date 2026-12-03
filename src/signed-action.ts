const utf8 = new TextEncoder();
const tokenPattern = /^[a-f0-9]{64}$/;

function keyFor(secret: string, usage: KeyUsage) {
  return crypto.subtle.importKey('raw', utf8.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [usage]);
}

function message(scope: string, id: string) {
  return utf8.encode(`huong-thien-nature:${scope}:${id}`);
}

export async function signAction(scope: string, id: string, secret: string) {
  const bytes = await crypto.subtle.sign('HMAC', await keyFor(secret, 'sign'), message(scope, id));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function verifyAction(scope: string, id: string, token: string, secret: string) {
  if (!tokenPattern.test(token)) return false;
  const bytes = Uint8Array.from(token.match(/../g)!, byte => Number.parseInt(byte, 16));
  return crypto.subtle.verify('HMAC', await keyFor(secret, 'verify'), bytes, message(scope, id));
}
