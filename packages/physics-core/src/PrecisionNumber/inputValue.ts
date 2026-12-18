import { isPlainObject, InterpretationError, hasOnlyKeys } from '@step-wise/js-utils'

import { PrecisionNumber } from './PrecisionNumber.ts'
import { countSignificantDigits, isNumberString } from './interpreting.ts'

export type PrecisionNumberInputData = {
	number?: string
	power?: string
}

export function isPrecisionNumberInputValue(value: unknown): value is PrecisionNumberInputData {
	if (!isPlainObject(value) || !hasOnlyKeys(value, ['number', 'power'])) return false
	const { number, power } = value as PrecisionNumberInputData
	return (number === undefined || typeof number === 'string') && (power === undefined || typeof power === 'string')
}

export function interpretPrecisionNumberInputValue(value: PrecisionNumberInputData): PrecisionNumber {
	const storageValue = inputValueToStorageValue(value)
	return new PrecisionNumber(storageValue)
}

function inputValueToStorageValue(value: PrecisionNumberInputData) {
	// Validate the input.
	let { number, power } = value
	if (number === '' || number === undefined) throw new InterpretationError('Could not interpret an empty string into a number.', 'Empty')
	if (number === '-' || number === '-.') throw new InterpretationError('Could not interpret a number consisting of only a minus sign.', 'MinusSign')
	if (number === '.') throw new InterpretationError('Could not interpret a number consisting of only a decimal separator.', 'DecimalSeparator')
	if (number.includes(',') || !isNumberString(number)) throw new InterpretationError(`Could not interpret the number "${number}".`, 'InvalidNumber')
	if (power === '-') throw new InterpretationError('Could not interpret a power consisting of only a minus sign.', 'MinusSign')

	// Interpret the input.
	power = power === undefined || power === '' ? '0' : power
	if (!/^-?\d+$/.test(power)) throw new InterpretationError(`Could not interpret the power "${power}" as an integer.`, 'InvalidPower')
	const parsedPower = parseInt(power)
	const numericValue = Number(`${number}e${power}`)
	if (!Number.isFinite(numericValue) || !Number.isFinite(parsedPower)) throw new InterpretationError('The number is outside the supported range.', 'OutOfRange')
	return {
		number: numericValue,
		significantDigits: countSignificantDigits(number),
		power: parsedPower,
	}
}

export function precisionNumberToInputValue(precisionNumber: PrecisionNumber): PrecisionNumberInputData {
	const power = precisionNumber.getDisplayPower()
	return {
		number: precisionNumber.getDisplayNumber(power),
		...(power === 0 ? {} : { power: power.toString() }),
	}
}
