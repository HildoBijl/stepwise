import { ensureInteger } from '../numbers/index.ts'
import { type NestedArray } from '../arrays/index.ts'

// Repeat the given function the given number of times and return the outcomes.
export function repeat<T>(times: number, fn: (index: number) => T): T[] {
	times = ensureInteger(times, { nonNegative: true })
	return repeatFromTo(0, times - 1, fn)
}

// Repeat a function until it produces a defined result, with a bounded number of attempts.
export function repeatUntilDefined<T>(fn: (index: number) => T | undefined, maxAttempts = 100, errorMessage = `Failed to obtain a defined result after ${maxAttempts} attempts.`): T {
	maxAttempts = ensureInteger(maxAttempts, { nonNegative: true, nonZero: true, safe: true })
	for (let index = 0; index < maxAttempts; index++) {
		const result = fn(index)
		if (result !== undefined) return result
	}
	throw new RangeError(errorMessage)
}

// Repeat a function for indices from min to max (both inclusive) and return the outcomes. If a non-function value is given, that value is repeated as-is.
export function repeatFromTo<T>(min: number, max: number, fn: (index: number) => T): T[]
export function repeatFromTo<T>(min: number, max: number, value: T): T[]
export function repeatFromTo<T>(min: number, max: number, fnOrValue: ((index: number) => T) | T): T[] {
	min = ensureInteger(min)
	max = ensureInteger(max)

	const times = max - min + 1
	if (times < 0) throw new RangeError(`Repeat error: needed to repeat a function a number of ${times} times, but this is impossible.`)

	const fn = typeof fnOrValue === 'function' ? fnOrValue as (index: number) => T : () => fnOrValue
	return new Array(times).fill(0).map((_, index) => fn(index + min))
}

// Repeat the given function over a multidimensional index range starting at zero.
export function repeatMultidimensional<T>(times: readonly number[], fn: (...indices: number[]) => T): NestedArray<T> | T {
	times = times.map(v => ensureInteger(v, { nonNegative: true }))
	return repeatMultidimensionalFromTo(times.map(() => 0), times.map(num => num - 1), fn)
}

// Repeat the given function over a multidimensional index range and return a nested array of outcomes.
export function repeatMultidimensionalFromTo<T>(min: readonly number[], max: readonly number[], fn: (...indices: number[]) => T): NestedArray<T> | T {
	if (min.length !== max.length) throw new RangeError(`Invalid min and max arrays: expected equal lengths, but got ${min.length} and ${max.length}.`)

	const repeatAtDepth = (depth: number, indices: readonly number[]): NestedArray<T> | T => {
		if (depth === min.length) return fn(...indices)
		return repeatFromTo(min[depth], max[depth], value => repeatAtDepth(depth + 1, [...indices, value]))
	}

	return repeatAtDepth(0, [])
}

// Call a function for every ascending combination of the given size from the indices zero up to length minus one.
export function forEachCombination(length: number, size: number, callback: (...indices: number[]) => void): void {
	length = ensureInteger(length, { nonNegative: true })
	size = ensureInteger(size, { nonNegative: true })
	if (size > length) throw new RangeError(`Invalid combination size: cannot pick ${size} indices from a range with length ${length}.`)

	const indices: number[] = []
	const addIndex = (start: number): void => {
		if (indices.length === size) return callback(...indices)
		const remaining = size - indices.length
		for (let index = start; index <= length - remaining; index++) {
			indices.push(index)
			addIndex(index + 1)
			indices.pop()
		}
	}
	addIndex(0)
}
