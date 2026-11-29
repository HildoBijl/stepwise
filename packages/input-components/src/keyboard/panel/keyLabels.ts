import { useMemo } from 'react'

import { useTextTranslation } from '@step-wise/i18n'

export type KeyboardKeyLabels = Readonly<Partial<Record<string, string>>>

export const keyboardMessages = { folder: ['packages', 'inputs'], catalog: 'keyboard', group: [], allowMissingProvider: true } as const

export const defaultKeyboardKeyLabels = Object.freeze({
	'-': 'Toggle minus sign',
	',': 'Decimal separator',
	TenPower: 'Power of ten',
	ArrowLeft: 'Move caret left',
	ArrowRight: 'Move caret right',
	Backspace: 'Backspace',
})

export function useKeyboardKeyLabels(overrides: KeyboardKeyLabels | undefined): KeyboardKeyLabels {
	const minusLabel = useKeyLabel('minusKey', '-')
	const decimalLabel = useKeyLabel('decimalKey', ',')
	const tenPowerLabel = useKeyLabel('tenPowerKey', 'TenPower')
	const leftLabel = useKeyLabel('leftKey', 'ArrowLeft')
	const rightLabel = useKeyLabel('rightKey', 'ArrowRight')
	const backspaceLabel = useKeyLabel('backspaceKey', 'Backspace')

	return useMemo(() => ({
		...overrides,
		'-': overrides?.['-'] ?? minusLabel,
		',': overrides?.[','] ?? decimalLabel,
		TenPower: overrides?.TenPower ?? tenPowerLabel,
		ArrowLeft: overrides?.ArrowLeft ?? leftLabel,
		ArrowRight: overrides?.ArrowRight ?? rightLabel,
		Backspace: overrides?.Backspace ?? backspaceLabel,
	}), [overrides, minusLabel, decimalLabel, tenPowerLabel, leftLabel, rightLabel, backspaceLabel])
}

function useKeyLabel(id: string, key: keyof typeof defaultKeyboardKeyLabels): string {
	return useTextTranslation({ ...keyboardMessages, id, source: defaultKeyboardKeyLabels[key] })
}
