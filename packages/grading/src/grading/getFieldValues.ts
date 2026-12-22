import type { GradingData } from './types.ts'

// Obtain the given answer and the expected answer from the input and solution objects.
export function getFieldValues<TSolution extends Record<string, unknown>, TKey extends keyof TSolution & string>(data: GradingData<TSolution>, fieldId: TKey): { answer: TSolution[TKey], expected: TSolution[TKey] } {
	// Make sure that the field exists in both the input and the solution.
	if (!Object.hasOwn(data.input, fieldId)) throw new Error(`Missing submitted value for field "${fieldId}".`)
	if (!data.solution || !Object.hasOwn(data.solution, fieldId)) throw new Error(`Missing solution value for field "${fieldId}".`)

	// Extract the given answer and the expected answer.
	const answer = data.input[fieldId] as TSolution[TKey]
	const expected = data.solution[fieldId]
	return { answer, expected }
}
