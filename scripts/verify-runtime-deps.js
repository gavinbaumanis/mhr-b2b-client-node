/*
 * Ensures every third-party require() under src/ is declared in src/package.json.
 * Run from repo root after npm install: node scripts/verify-runtime-deps.js
 */
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, '..', 'src');
const PKG = JSON.parse(
	fs.readFileSync(path.join(SRC, 'package.json'), 'utf8')
);
const DECLARED = new Set(Object.keys(PKG.dependencies || {}));

const REQUIRES_RE =
	/require\(\s*['"]([^'"./][^'"]*)['"]\s*\)|require\(\s*["']([^"'.][^"']*)["']\s*\)/g;

const BUILTIN_PREFIXES = ['node:', '.', '/', '@/', '#'];
function isBuiltinish(spec) {
	if (!spec || spec.startsWith('.') || spec.startsWith('/')) return true;
	for (const p of BUILTIN_PREFIXES) {
		if (spec.startsWith(p)) return true;
	}
	const root = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
	return (
		[
			'crypto',
			'fs',
			'path',
			'https',
			'http',
			'stream',
			'constants',
			'child_process',
			'util',
			'zlib',
			'buffer',
			'events',
			'process',
			'url',
			'querystring',
			'tls',
			'net',
			'dns',
			'os',
		].includes(root)
	);
}

function rootName(spec) {
	return spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
}

function scanFile(file, missing, seen) {
	let text;
	try {
		text = fs.readFileSync(file, 'utf8');
	} catch {
		return;
	}
	let m;
	REQUIRES_RE.lastIndex = 0;
	while ((m = REQUIRES_RE.exec(text)) !== null) {
		const spec = (m[1] || m[2]).trim();
		if (isBuiltinish(spec)) continue;
		const pkg = rootName(spec);
		if (seen.has(pkg)) continue;
		seen.add(pkg);
		if (!DECLARED.has(pkg)) missing.push({ pkg, file });
	}
}

function walk(dir, missing, seen) {
	for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, ent.name);
		if (ent.isDirectory()) {
			if (ent.name === 'node_modules') continue;
			walk(p, missing, seen);
		} else if (ent.isFile() && ent.name.endsWith('.js')) {
			scanFile(p, missing, seen);
		}
	}
}

function main() {
	const seen = new Set();
	const missing = [];
	walk(SRC, missing, seen);

	if (missing.length) {
		console.error('Missing from src/package.json dependencies:\n');
		for (const { pkg, file } of missing) {
			console.error(`  ${pkg}  (required from ${path.relative(path.join(__dirname, '..'), file)})`);
		}
		process.exit(1);
	}
	console.log(
		`OK: all ${seen.size} third-party package roots under src/ are listed in src/package.json dependencies.`
	);
	process.exit(0);
}

main();
