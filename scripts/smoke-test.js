const lib = require("../src");
const documents = require("../src/sample/entities/documents");

Promise.all([
	lib.cda.pathologyReportAsync(documents.pathologyReports[0]),
	lib.cda.diagnosticImagingReportAsync(documents.diagnosticImagingReports[0])
]).then(([pathology, diagnosticImaging]) => {
	if (!pathology.xml || !diagnosticImaging.xml) {
		throw new Error("Smoke test failed: expected XML payloads were not generated.");
	}

	console.log("smoke ok");
}).catch(error => {
	console.error(error);
	process.exit(1);
});
