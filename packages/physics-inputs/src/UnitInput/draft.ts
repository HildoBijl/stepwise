import { type UnitFactorInputValue, type UnitInputData, interpretPrefixAndUnitDefinitionString } from '@step-wise/physics-core'

// Parsed parts of a unit draft for rendering and normalization.
export type FactorDraft = { text: string, power?: string }
type ParsedUnitDraft = { numerator: FactorDraft[], denominator: FactorDraft[] }

// Hydrate: turn InputValue to InputState.
export function hydrateUnit({ numerator = [], denominator = [] }: UnitInputData): string {
	const productText = (factors: UnitFactorInputValue[]) => factors.map(({ text = '', power }) => factorText({ text, power: power || undefined })).join('*')
	const text = productText(numerator)
	return denominator.length ? `${text}/${productText(denominator)}` : text
}

// Normalize: turn InputState to InputValue.
export function normalizeUnit(text: string): UnitInputData {
	const draft = parseUnitDraft(text)
	// Handler to normalize a product of unit factors.
	const normalizeProduct = (product: FactorDraft[]): UnitFactorInputValue[] => product.map(({ text, power }) => {
		const interpreted = interpretPrefixAndUnitDefinitionString(text)
		const symbol = interpreted.valid ? interpreted.prefix.str + interpreted.unit.str : text
		return { text: symbol, ...(power && { power }) }
	})

	// Normalize numerator and denominator. A lone blank numerator is the editor's placeholder for the implicit 1.
	const [firstNumerator] = draft.numerator
	const numerator = draft.numerator.length === 1 && !firstNumerator?.text && !firstNumerator?.power ? [] : normalizeProduct(draft.numerator)
	const denominator = normalizeProduct(draft.denominator)
	return { ...(numerator.length && { numerator }), ...(denominator.length && { denominator }) }
}

// Turn a unit factor into text.
export function factorText({ text, power }: FactorDraft): string {
	return power === undefined ? text : `${text}^${power}`
}

export function parseUnitDraft(text: string): ParsedUnitDraft {
	const product = (row: string) => row.split('*').map(factor => {
		const [text, power] = factor.split('^')
		return { text, power }
	})
	const [numerator, denominator] = text.split('/')
	return { numerator: product(numerator), denominator: denominator === undefined ? [] : product(denominator) }
}

// Check if a power is OK.
export function isFactorPowerValid(power: string): boolean {
	return /^\d+$/.test(power) && Number.isSafeInteger(Number(power)) && Number(power) > 0
}
