import { type FormFieldId, type FormFieldRegistry, areFieldInputValuesEqual } from '../fields/index.ts'

import type { FieldInterpretation, FormDomainValues, FormInterpretationManager, InterpretInputValue } from './types.ts'

export function createInterpretationManager(registry: FormFieldRegistry, interpretInputValue: InterpretInputValue): FormInterpretationManager {
	const interpretations = new Map<FormFieldId, FieldInterpretation>()

	const interpretField: FormInterpretationManager['interpretField'] = (fieldId, inputValue) => {
		const { definition } = registry.requireField(fieldId)
		const cached = interpretations.get(fieldId)
		if (cached && areFieldInputValuesEqual(definition, cached.inputValue, inputValue)) return cached

		let interpretation: FieldInterpretation
		try {
			interpretation = { valid: true, inputValue, domainValue: interpretInputValue(inputValue) }
		} catch (error) {
			interpretation = { valid: false, inputValue, error }
		}
		interpretations.set(fieldId, interpretation)
		return interpretation
	}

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

	const invalidateField: FormInterpretationManager['invalidateField'] = fieldId => { interpretations.delete(fieldId) }
	const invalidateAll: FormInterpretationManager['invalidateAll'] = () => interpretations.clear()

	return { interpretField, interpretFields, invalidateField, invalidateAll }
}
