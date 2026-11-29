import { type UnitFactorInputValue, type UnitInputData, interpretPrefixAndUnitDefinitionString } from '@step-wise/physics-core'

// Types for the InputState (without cursor).
export type FactorDraft = { text: string, power?: string }
export type UnitDraft = { numerator: FactorDraft[], denominator: FactorDraft[] }

// Hydrate: turn InputValue to InputState.
export function hydrateUnit({ numerator = [], denominator = [] }: UnitInputData): UnitDraft {
	const hydrate = ({ text = '', power }: UnitFactorInputValue): FactorDraft => ({ text, power: power || undefined })
	return { numerator: numerator.length ? numerator.map(hydrate) : [{ text: '' }], denominator: denominator.map(hydrate) }
}

// Normalize: turn InputState to InputValue.
export function normalizeUnit(draft: UnitDraft): UnitInputData {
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

// Turn a product of unit factors into text.
export function productText(product: FactorDraft[]): string {
	return product.map(factorText).join('*')
}

// Turn a unit into text. This text is then used to manipulate it, and then it's converted back to a unit again.
export function draftText({ numerator, denominator }: UnitDraft): string {
	const text = productText(numerator)
	return denominator.length ? `${text}/${productText(denominator)}` : text
}

// Turn text back into a Unit.
export function draftFromText(text: string): UnitDraft {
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
