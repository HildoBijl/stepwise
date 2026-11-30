import { InterpretationError, isPlainObject, hasOnlyKeys } from '@step-wise/js-utils'

import { type PrecisionNumberInputData, isPrecisionNumberInputValue, interpretPrecisionNumberInputValue, precisionNumberToInputValue } from '../PrecisionNumber/index.ts'
import { type UnitInputData, isUnitInputValue, interpretUnitInputValue, unitToInputValue } from '../Unit/index.ts'

import { Quantity } from './Quantity.ts'

export type QuantityInputData = {
	value: PrecisionNumberInputData
	unit?: UnitInputData
}

export class QuantityInterpretationError extends InterpretationError {
	readonly part: keyof QuantityInputData

	constructor(part: keyof QuantityInputData, cause: InterpretationError) {
		super(cause.message, cause.code, cause)
		this.name = 'QuantityInterpretationError'
		this.part = part
	}
}

export function isQuantityInputValue(value: unknown): value is QuantityInputData {
	if (!isPlainObject(value) || !hasOnlyKeys(value, ['value', 'unit'])) return false
	const { value: numericValue, unit } = value as QuantityInputData
	return isPrecisionNumberInputValue(numericValue) && (unit === undefined || isUnitInputValue(unit))
}

export function interpretQuantityInputValue(value: QuantityInputData): Quantity {
	const { value: number, unit } = value
	return new Quantity({
		value: interpretPart('value', () => interpretPrecisionNumberInputValue(number)),
		unit: unit === undefined ? undefined : interpretPart('unit', () => interpretUnitInputValue(unit)),
	})
}

function interpretPart<Result>(part: keyof QuantityInputData, interpret: () => Result): Result {
	try {
		return interpret()
	} catch (error) {
		if (error instanceof InterpretationError) throw new QuantityInterpretationError(part, error)
		throw error
	}
}

export function quantityToInputValue(quantity: Quantity): QuantityInputData {
	return {
		value: precisionNumberToInputValue(quantity.value),
		...(quantity.unit.isEmpty() ? {} : { unit: unitToInputValue(quantity.unit) }),
	}
}
