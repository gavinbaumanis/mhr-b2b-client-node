/*
 * MIME multipart: getAttachment from ../src/my-health-record/mime-multipart.js
 *
 * Assumptions:
 * - Synthetic bodies use CRLF (\r\n) line endings as in HTTP multipart.
 * - The boundary token in Content-Type must match the delimiter lines in the body;
 *   getAttachment prepends '--' internally when scanning (see implementation).
 * - Only the first matching part with Content-Type application/octet-stream or
 *   application/zip is returned as package.
 * - getAttachment may leave a trailing CRLF after the payload in the Buffer; tests
 *   compare only the leading subarray equal to the intended binary payload.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { getAttachment } = require('../src/my-health-record/mime-multipart');

describe('mime-multipart getAttachment', () => {
	it('extracts binary package from multipart body (octet-stream)', () => {
		const b = 'mimeSep';
		const payload = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
		const body = Buffer.concat([
			Buffer.from(`--${b}\r\n`),
			Buffer.from('Content-Type: application/octet-stream\r\n'),
			Buffer.from('\r\n'),
			payload,
			Buffer.from(`\r\n--${b}--\r\n`),
		]);
		const httpResponse = {
			headers: {
				'content-type': `multipart/related; type="application/xop+xml"; boundary="${b}"`,
			},
		};
		const out = getAttachment(httpResponse, body);
		assert.ok(Buffer.isBuffer(out.package));
		assert.deepEqual(out.package.subarray(0, payload.length), payload);
	});

	it('extracts binary package when part is application/zip', () => {
		const b = 'zipB';
		const payload = Buffer.from('ZIPBYTES');
		const body = Buffer.concat([
			Buffer.from(`--${b}\r\n`),
			Buffer.from('Content-Type: application/zip\r\n'),
			Buffer.from('\r\n'),
			payload,
			Buffer.from(`\r\n--${b}--\r\n`),
		]);
		const httpResponse = {
			headers: {
				'content-type': `multipart/related; boundary="${b}"`,
			},
		};
		const out = getAttachment(httpResponse, body);
		assert.deepEqual(out.package.subarray(0, payload.length), payload);
	});
});
