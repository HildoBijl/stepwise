import { Translation, useTextTranslation } from '@step-wise/i18n'

const address = { folder: ['packages', 'inputs'], catalog: 'fundamental', group: ['multipleChoice'], allowMissingProvider: true } as const

export const missingChoiceFeedback = <Translation {...address} id="required">Please select an answer.</Translation>
export const missingMultipleChoicesFeedback = <Translation {...address} id="requiredMultiple">Please select at least one answer.</Translation>
export const invalidChoiceFeedback = <Translation {...address} id="invalid">Select from the available options.</Translation>
export const revealedEmptySelection = <Translation {...address} id="revealedEmptySelection">None of the options apply.</Translation>

export function useMultipleChoiceGroupLabel(): string {
	return useTextTranslation({ ...address, id: 'groupLabel', source: 'Answer choices' })
}

export function useChoiceFeedbackLabel(correct: boolean): string {
	return useTextTranslation({ ...address, id: correct ? 'correct' : 'incorrect', source: correct ? 'Correct option' : 'Incorrect option' })
}
