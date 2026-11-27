import { type FormFieldId, type FormFieldRegistry, areFieldInputValuesEqual } from '../fields/index.ts'

import type { FieldInterpretation, FormDomainValues, FormInterpretationManager, InterpretInputValue } from './types.ts'

export function createInterpretationManager(registry: FormFieldRegistry, interpretInputValue: InterpretInputValue): FormInterpretationManager {
	// Set up memory to store the interpretations.
	const interpretations = new Map<FormFieldId, FieldInterpretation>()

	// Interpret a single field.
	const interpretField: FormInterpretationManager['interpretField'] = (fieldId, inputValue) => {
		// If the input value matches the last interpretation, return the last result.
		const { definition } = registry.requireField(fieldId)
		const cached = interpretations.get(fieldId)
		if (cached && areFieldInputValuesEqual(definition, cached.inputValue, inputValue)) return cached

		// Start the interpretation and track any potential error.
		let interpretation: FieldInterpretation
		try {
			interpretation = { valid: true, inputValue, domainValue: interpretInputValue(inputValue) }
		} catch (error) {
			interpretation = { valid: false, inputValue, error }
		}
		interpretations.set(fieldId, interpretation)
		return interpretation
	}

	// Interpret multiple fields at the same time, and bundle the resulting domain values.
	const interpretFields: FormInterpretationManager['interpretFields'] = inputValues => {
		const results = new Map<FormFieldId, FieldInterpretation>()
		const domainEntries: [FormFieldId, unknown][] = []
		for (const [fieldId, inputValue] of Object.entries(inputValues)) {
			if (!registry.getField(fieldId)?.registrationCount) continue
			const interpretation = interpretField(fieldId, inputValue)
			results.set(fieldId, interpretation)
			if (interpretation.valid) domainEntries.push([fieldId, interpretation.domainValue])
		}
		const domainValues: FormDomainValues = Object.fromEntries(domainEntries)
		return { interpretations: results, domainValues }
	}

	// Invalidate the interpretation of one or all fields.
	const invalidateField: FormInterpretationManager['invalidateField'] = fieldId => { interpretations.delete(fieldId) }
	const invalidateAll: FormInterpretationManager['invalidateAll'] = () => interpretations.clear()

	// Return all defined functions as InterpretationManager.
	return { interpretField, interpretFields, invalidateField, invalidateAll }
}
