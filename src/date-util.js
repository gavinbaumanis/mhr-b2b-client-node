const {
	format,
	formatISO,
	parseISO,
	isValid,
	differenceInYears,
	isBefore,
	isAfter,
} = require('date-fns');

function parse(input) {
	if (input == null || input === '') return new Date(NaN);
	if (input instanceof Date) return input;
	if (typeof input === 'number') return new Date(input);
	if (typeof input === 'string') {
		const x = parseISO(input);
		if (isValid(x)) return x;
	}
	const n = new Date(input);
	return isValid(n) ? n : new Date(NaN);
}

function fmt(input, pattern) {
	const d = parse(input);
	return isValid(d) ? format(d, pattern) : '';
}

function fmtNow(pattern) {
	return format(new Date(), pattern);
}

function formatIsoNow() {
	return formatISO(new Date());
}

function earliest(values) {
	if (!values || values.length === 0) return undefined;
	return values.reduce((a, b) => {
		const da = parse(a);
		const db = parse(b);
		if (!isValid(db)) return a;
		if (!isValid(da)) return b;
		return isBefore(da, db) ? a : b;
	});
}

function latest(values) {
	if (!values || values.length === 0) return undefined;
	return values.reduce((a, b) => {
		const da = parse(a);
		const db = parse(b);
		if (!isValid(db)) return a;
		if (!isValid(da)) return b;
		return isAfter(da, db) ? a : b;
	});
}

module.exports = {
	parse,
	fmt,
	fmtNow,
	formatIsoNow,
	differenceInYears: (later, earlier) =>
		differenceInYears(parse(later), parse(earlier)),
	earliest,
	latest,
};
