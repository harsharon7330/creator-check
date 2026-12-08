#!/usr/bin/env node
// Creates (or resets) an admin account.
//   npm run admin:create -- you@example.com "Your Name"           (local database)
//   npm run admin:create -- you@example.com "Your Name" --remote  (live database)
// You will be asked for a password; it is hashed here and never stored in plain text.
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [email, name, flag] = process.argv.slice(2);
if (!email || !name) {
  console.error('Usage: npm run admin:create -- <email> "<name>" [--remote]');
  process.exit(1);
}
const password =
  process.env.ADMIN_PASSWORD ||
  (await new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    rl.question('Password (12+ characters): ', (a) => {
      rl.close();
      resolve(a);
    });
  }));
if (password.length < 12) {
  console.error('Password must be at least 12 characters.');
  process.exit(1);
}

const iterations = 100000;
const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, iterations, 32, 'sha256');
const stored = `pbkdf2$${iterations}$${salt.toString('base64')}$${hash.toString('base64')}`;
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const sql = `INSERT INTO admins (email, name, password_hash, role) VALUES (${q(email.toLowerCase())}, ${q(name)}, ${q(stored)}, 'admin')
ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, role = 'admin', active = 1;`;
const dir = mkdtempSync(join(tmpdir(), 'cc-admin-'));
const file = join(dir, 'admin.sql');
writeFileSync(file, sql);
try {
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'creator-check', flag === '--remote' ? '--remote' : '--local', `--file=${file}`], { stdio: 'inherit' });
  console.log(`Admin ${email} is ready. Sign in at /admin/`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
