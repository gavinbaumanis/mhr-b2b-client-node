/*
 * date-util: unit tests for ../src/date-util.js (date-fns wrappers).
 *
 * Conventions:
 * - Calendar dates use the Date(year, monthIndex, …) constructor so expectations
 *   use the host machine local timezone (same as fmt()/format() in production).
 * - Do not assert on fmt(isoString, …) time-of-day from a Zulu ISO string here;
 *   local offset would make outputs environment-specific.
 * - earliest()/latest() return one of the original input values (reference equality
 *   for strings), not a normalised clone.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
	parse,
	fmt,
	differenceInYears,
	earliest,
	latest,
	formatIsoNow,
} = require('../src/date-util');

describe('date-util', () => {
	it('fmt formats local Date with HL7-style pattern', () => {
		const d = new Date(2020, 2, 15, 14, 30, 45);
		assert.equal(fmt(d, 'yyyyMMddHHmmss'), '20200315143045');
	});

	it('fmt returns empty string for invalid input', () => {
		assert.equal(fmt('not-a-date', 'yyyy-MM-dd'), '');
	});

	it('fmt handles Date instance', () => {
		const d = new Date(2021, 5, 1, 12, 0, 0);
		assert.match(fmt(d, 'dd-MMM-yyyy'), /^01-Jun-2021$/);
	});

	it('differenceInYears matches calendar years between dates', () => {
		assert.equal(
			differenceInYears('2025-06-01', '2000-01-01'),
			25
		);
	});

	it('earliest picks smallest date', () => {
		assert.equal(
			earliest(['2024-01-02', '2024-01-01', '2024-01-03']),
			'2024-01-01'
		);
	});

	it('latest picks largest date', () => {
		assert.equal(
			latest(['2024-01-02', '2024-01-01', '2024-01-03']),
			'2024-01-03'
		);
	});

	it('earliest and latest return undefined for empty array', () => {
		assert.equal(earliest([]), undefined);
		assert.equal(latest([]), undefined);
		assert.equal(earliest(undefined), undefined);
	});

	it('formatIsoNow returns parseable ISO string', () => {
		const s = formatIsoNow();
		assert.ok(typeof s === 'string' && s.length > 10);
		assert.ok(!Number.isNaN(Date.parse(s)));
	});

	it('parse returns Date for ISO string', () => {
		const d = parse('2019-12-31T00:00:00.000Z');
		assert.ok(d instanceof Date);
		assert.ok(!Number.isNaN(d.getTime()));
	});
});
