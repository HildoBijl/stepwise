import type { Load } from '@step-wise/engineering-mechanics'
import type { FormFieldDefinition, LiveValidation } from '@step-wise/form'
import type { VectorLike } from '@step-wise/geometry'
import { Translation } from '@step-wise/i18n'
import { type FreeBodyDiagramInputValue, FreeBodyDiagramType, freeBodyDiagramInputValueAdapter } from '@step-wise/mechanics-value-types'

import { areDiagramInputValuesEqual, normalizeLoads } from './loadOrder.ts'
import { freeBodyDiagramMessages } from './messages.ts'
import type { FreeBodyDiagramDomainValidator } from './types.ts'
import { validateLoads } from './validation.ts'

type DefinitionOptions = {
	required: boolean
	allowMoments: boolean
	allowedPoints?: readonly VectorLike[]
	liveValidation: LiveValidation
	validateDomainValue?: FreeBodyDiagramDomainValidator
}

// Set up the validation messages for the free body diagram input. These messages are used to provide feedback to the user when their input is invalid.
const validationMessages = {
	required: <Translation {...freeBodyDiagramMessages} id="required">Draw at least one load.</Translation>,
	momentsNotAllowed: <Translation {...freeBodyDiagramMessages} id="momentsNotAllowed">Remove the moments. Only forces are allowed here.</Translation>,
	duplicateLoads: <Translation {...freeBodyDiagramMessages} id="duplicateLoads">Remove the duplicate loads.</Translation>,
	unconnectedLoads: <Translation {...freeBodyDiagramMessages} id="unconnectedLoads">Attach every load to a marked point.</Translation>,
}

// Create a field definition for a free body diagram input. This defines how the input is normalized, validated, and compared.
export function createFreeBodyDiagramFieldDefinition(options: DefinitionOptions): FormFieldDefinition<Load[], FreeBodyDiagramInputValue, Load[]> {
	return {
		defaultInputValue: { type: FreeBodyDiagramType, value: [] },
		normalizeInput: normalizeLoads,
		hydrateInput: freeBodyDiagramInputValueAdapter.interpret,
		areInputValuesEqual: areDiagramInputValuesEqual,
		isInputValueEmpty: ({ value }) => !value.length,
		liveValidation: options.liveValidation,
		getInterpretationErrorFeedback: () => <Translation {...freeBodyDiagramMessages} id="invalid">Enter a valid free-body diagram.</Translation>,
		validateDomainValue(data) {
			const issue = validateLoads(data.domainValue, options)
			if (issue) return { valid: false, feedback: validationMessages[issue.code], details: { loadIndices: issue.loadIndices } }
			return options.validateDomainValue?.(data) ?? { valid: true }
		},
	}
}
