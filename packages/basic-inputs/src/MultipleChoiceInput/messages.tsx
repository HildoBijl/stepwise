import { Translation, useTextTranslation } from '@step-wise/i18n'

const address = { folder: ['packages', 'inputs'], catalog: 'basic', group: ['multipleChoice'], allowMissingProvider: true } as const

export const missingChoiceFeedback = <Translation {...address} id="required">Select an option.</Translation>
export const invalidChoiceFeedback = <Translation {...address} id="invalid">Select from the available options.</Translation>

export function useMultipleChoiceGroupLabel(): string {
	return useTextTranslation({ ...address, id: 'groupLabel', source: 'Answer choices' })
}

export function useChoiceFeedbackLabel(correct: boolean): string {
	return useTextTranslation({ ...address, id: correct ? 'correct' : 'incorrect', source: correct ? 'Correct option' : 'Incorrect option' })
}
