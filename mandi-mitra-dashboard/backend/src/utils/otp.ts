import crypto from 'node:crypto';

export function generateOtp(length = 6): string {
  const digits = '0123456789';
  let code = '';
  for (let i = 0; i < length; i += 1) {
    const randomIndex = crypto.randomInt(0, digits.length);
    code += digits[randomIndex];
  }
  return code;
}
