/*
 * CDA generation: integration-style checks against sample fixtures.
 *
 * Assumptions:
 * - Fixtures come from ../src/sample/entities/documents.js (shared with smoke-test).
 * - Loading ../src/cda pulls native/transitive deps (e.g. libxmljs2, pdfkit); tests
 *   assume those install successfully on the runner (same as npm run test:smoke).
 * - Async report tests only assert minimal stable markers (ClinicalDocument, HL7 v3
 *   namespace URI), not full schema validity.
 * - Metadata tests pass a dummy package Buffer; only length/content for hashing and
 *   shape of registry fields are asserted. creation/service times are 14-digit
 *   strings (yyyyMMddHHmmss) whose values depend on fixture dates.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const cda = require('../src/cda');
const documents = require('../src/sample/entities/documents');

describe('CDA generation', () => {
	it('pathologyReportAsync returns XML with CDA markers', async () => {
		const { xml } = await cda.pathologyReportAsync(documents.pathologyReports[0]);
		assert.ok(typeof xml === 'string' && xml.length > 100);
		assert.ok(xml.includes('ClinicalDocument'));
		assert.ok(xml.includes('urn:hl7-org:v3'));
	});

	it('diagnosticImagingReportAsync returns XML with CDA markers', async () => {
		const { xml } = await cda.diagnosticImagingReportAsync(
			documents.diagnosticImagingReports[0]
		);
		assert.ok(typeof xml === 'string' && xml.length > 100);
		assert.ok(xml.includes('ClinicalDocument'));
		assert.ok(xml.includes('urn:hl7-org:v3'));
	});

	it('pathologyReportMetadata exposes registry fields', () => {
		const pkg = Buffer.from('x');
		const meta = cda.pathologyReportMetadata(documents.pathologyReports[0], pkg);
		assert.equal(meta.name, 'Pathology Report');
		assert.match(meta.creationTime, /^\d{14}$/);
		assert.match(meta.serviceStartTime, /^\d{14}$/);
		assert.match(meta.serviceStopTime, /^\d{14}$/);
		assert.ok(meta.hash && meta.documentId);
	});

	it('diagnosticImagingReportMetadata exposes registry fields', () => {
		const pkg = Buffer.from('x');
		const meta = cda.diagnosticImagingReportMetadata(
			documents.diagnosticImagingReports[0],
			pkg
		);
		assert.equal(meta.name, 'Diagnostic Imaging Report');
		assert.match(meta.creationTime, /^\d{14}$/);
		assert.match(meta.serviceStartTime, /^\d{14}$/);
		assert.match(meta.serviceStopTime, /^\d{14}$/);
		assert.ok(meta.hash && meta.documentId);
	});
});
