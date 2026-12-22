import { Translation, useTextTranslation } from '@step-wise/i18n'

const address = { folder: ['packages', 'inputs'], catalog: 'fundamental', group: ['integer'], allowMissingProvider: true } as const

export function useIntegerInputText(id: string, source: string): string {
	return useTextTranslation({ ...address, id, source })
}

export const invalidIntegerFeedback = <Translation {...address} id="invalid">Enter a valid integer.</Translation>
export const nonNegativeIntegerFeedback = <Translation {...address} id="nonNegative">Enter zero or a positive integer.</Translation>
