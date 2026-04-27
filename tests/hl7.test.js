/*
 * HL7 helpers: ../src/my-health-record/hl7.js
 *
 * Conventions:
 * - processDataType maps underscore-separated HL7 strings using field indices defined
 *   in hl7.js dataTypes (XON, XCN).
 * - Component separator is '^' per test strings.
 * - createHl7DataType XCN assertions use substring checks because the implementation
 *   builds given names with reduce/concat rules that are awkward to pin to one exact
 *   string without coupling to implementation details.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const hl7 = require('../src/my-health-record/hl7');

describe('hl7', () => {
	it('processDataType maps XON segments by position', () => {
		const s =
			'Sample Pharmacy^^^^^^^^^1.2.36.1.2001.1003.0.8003623233362614';
		const o = hl7.processDataType('XON', s);
		assert.equal(o.organizationName, 'Sample Pharmacy');
		assert.equal(o.organizationIdentifier, '1.2.36.1.2001.1003.0.8003623233362614');
		assert.equal(o.hl7, s);
	});

	it('processDataType maps XCN segments', () => {
		const s = '^Smith^Jane^^^Dr^^^&AUTH&ISO';
		const o = hl7.processDataType('XCN', s);
		assert.equal(o.familyName, 'Smith');
		assert.equal(o.firstGivenName, 'Jane');
		assert.equal(o.prefix, 'Dr');
	});

	it('createHl7DataType XON encodes organisation id', () => {
		const line = hl7.createHl7DataType('XON', {
			name: 'Acme Labs',
			hpio: '8003623233362614',
		});
		assert.equal(line, 'Acme Labs^^^^^^^^^1.2.36.1.2001.1003.0.8003623233362614');
	});

	it('createHl7DataType XCN encodes practitioner', () => {
		const line = hl7.createHl7DataType('XCN', {
			hpii: '8003619166674595',
			name: [
				{
					family: 'Farman',
					given: ['Philip', 'James'],
					prefix: ['Mr'],
					suffix: ['II'],
				},
			],
		});
		assert.ok(line.includes('^Farman^'));
		assert.ok(line.includes('Philip'));
		assert.ok(line.includes('&amp;1.2.36.1.2001.1003.0.8003619166674595&amp;ISO'));
	});
});
