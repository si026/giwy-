/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 密码加密与校验（Node 内置 scrypt，不引入第三方加密库）

const si_crypto = require('crypto');

// 生成 scrypt$盐$哈希 格式的密码串
function si_hashPassword(si_plain) {
  const si_salt = si_crypto.randomBytes(16).toString('hex');
  const si_hash = si_crypto.scryptSync(String(si_plain), si_salt, 64).toString('hex');
  return `scrypt$${si_salt}$${si_hash}`;
}

// 校验明文密码与数据库中的哈希是否匹配
function si_verifyPassword(si_plain, si_stored) {
  const si_parts = String(si_stored || '').split('$');
  if (si_parts.length !== 3 || si_parts[0] !== 'scrypt') return false;
  const [, si_salt, si_hash] = si_parts;
  const si_calc = si_crypto.scryptSync(String(si_plain), si_salt, 64).toString('hex');
  const si_a = Buffer.from(si_calc);
  const si_b = Buffer.from(si_hash);
  if (si_a.length !== si_b.length) return false;
  return si_crypto.timingSafeEqual(si_a, si_b);
}

module.exports = { si_hashPassword, si_verifyPassword };
