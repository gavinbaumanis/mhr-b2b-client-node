/*
 * Runs all tests/*.test.js via node --test.
 *
 * Convention: add new suites as *.test.js under tests/ (flat directory); they are
 * picked up automatically. Order follows readdir (lexical), not declaration order.
 */

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const testsDir = path.join(__dirname, '..', 'tests');
const args = fs
	.readdirSync(testsDir)
	.filter((n) => n.endsWith('.test.js'))
	.map((n) => path.join(testsDir, n));

if (args.length === 0) {
	console.error('No tests/*.test.js files found');
	process.exit(1);
}

const r = spawnSync(process.execPath, ['--test', ...args], { stdio: 'inherit' });
process.exit(r.status ?? 1);
