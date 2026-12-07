// Define the most basic maths settings and derive the type from it.
const basic = {
	addition: true,
	subtraction: true,
	brackets: false,
	multiplication: false,
	division: false,
	powers: false,
	roots: false,
	algebra: false,
	trigonometry: false,
	logarithms: false,
	decimal: false,
	plusMinus: false,
	subscripts: false,
	accents: false,
	pi: false,
	euler: false,
	greek: false,
}
export type MathFeatures = Record<keyof typeof basic, boolean>

// Expand to more advanced settings.
const arithmetic: MathFeatures = { ...basic, division: true, multiplication: true, brackets: true }
const algebra: MathFeatures = { ...arithmetic, algebra: true, powers: true, roots: true, subscripts: true }
const full: MathFeatures = { ...algebra, trigonometry: true, logarithms: true, pi: true, euler: true, accents: true }
const numeric: MathFeatures = { ...full, algebra: false, subscripts: false, accents: false }

// Bundle the settings in a preset list.
const presets = { basic, arithmetic, algebra, numeric, full }
export type MathPreset = keyof typeof presets

// Resolve the features from a preset and optional overrides.
export function resolveMathFeatures(preset: MathPreset = 'full', overrides?: Partial<MathFeatures>): MathFeatures {
	const options = { ...presets[preset], ...overrides }
	return { ...options, pi: options.pi || options.greek }
}
