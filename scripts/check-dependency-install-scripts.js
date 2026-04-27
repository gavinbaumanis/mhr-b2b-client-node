/*
 * Walks node_modules and reports install-related lifecycle scripts.
 * Flags patterns that often warrant review (bash, node-gyp, prebuild-install, global npm, etc.).
 * Note: "prepublish" in a published package is not run on a normal consumer "npm install"
 * of the tarball; "install" / "postinstall" / "prepare" (per npm version) are the main
 * install-time concerns.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', 'node_modules');
const INSTALL_KEYS = [
	'preinstall',
	'install',
	'postinstall',
	'prepare',
	'preprepare',
	'prepublish',
	'prepack',
	'postpack',
];

const RISK_REGEX =
	/\b(curl|wget|Invoke-WebRequest|iwr\b|chmod\s+|rm\s+-rf\s+\/(|\s)|\beval\b|child_process|\bexec\s*\(|\bspawn\s*\(|\bbash\b|npm\s+install\s+-g|\bprebuild-install\b|node-gyp\b)/i;

/** Scripts that match RISK_REGEX but are common, bounded clean steps (still review periodically). */
function isLikelyBenignClean(script) {
	const t = script.trim();
	return /^rm\s+-rf\s+(dist|build|lib|out)\s*$/i.test(t);
}

function readPkg(dir) {
	const p = path.join(dir, 'package.json');
	try {
		return JSON.parse(fs.readFileSync(p, 'utf8'));
	} catch {
		return null;
	}
}

function walk(dir, depth, out) {
	if (depth > 20) return;
	let entries;
	try {
		entries = fs.readdirSync(dir, { withFileTypes: true });
	} catch {
		return;
	}
	const pkg = readPkg(dir);
	if (pkg && pkg.scripts) {
		for (const key of INSTALL_KEYS) {
			const script = pkg.scripts[key];
			if (!script) continue;
			let risky = RISK_REGEX.test(script);
			if (risky && isLikelyBenignClean(script)) risky = false;
			out.push({
				name: pkg.name || dir,
				version: pkg.version || '?',
				dir: path.relative(path.join(__dirname, '..'), dir),
				hook: key,
				script,
				risky,
			});
		}
	}
	for (const ent of entries) {
		if (!ent.isDirectory() || ent.name === '.bin') continue;
		walk(path.join(dir, ent.name), depth + 1, out);
	}
}

function main() {
	if (!fs.existsSync(ROOT)) {
		console.error('node_modules missing; run npm install from repo root.');
		process.exit(1);
	}
	const entries = [];
	walk(ROOT, 0, entries);

	const risky = entries.filter((e) => e.risky);
	const benign = entries.filter((e) => !e.risky);

	console.log(
		`Dependency lifecycle hooks: ${entries.length} total (${risky.length} flagged for review)\n`
	);

	for (const e of risky) {
		console.log(`[review] ${e.name}@${e.version} (${e.dir})`);
		console.log(`  ${e.hook}: ${e.script.slice(0, 200)}${e.script.length > 200 ? '…' : ''}\n`);
	}

	if (benign.length && process.argv.includes('--verbose')) {
		console.log('Other hooks (often node-gyp / clean builds):\n');
		for (const e of benign) {
			console.log(`  ${e.name}@${e.version} ${e.hook}: ${e.script.slice(0, 120)}…`);
		}
	}

	if (risky.length === 0) {
		console.log(
			'No hooks matched high-risk patterns (curl/wget/exec/spawn/etc.). Native addons may still run node-gyp compile scripts — inspect --verbose output if needed.'
		);
	} else {
		console.log(
			'Review flagged hooks above; many native modules legitimately spawn compilers or prebuild downloaders. Confirm authors and scripts match expectations.'
		);
	}
	process.exit(0);
}

main();
