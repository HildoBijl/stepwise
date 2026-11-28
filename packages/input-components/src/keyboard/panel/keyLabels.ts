export type KeyboardKeyLabels = Readonly<Partial<Record<string, string>>>

export const defaultKeyboardKeyLabels = Object.freeze({
	'-': 'Toggle minus sign',
	',': 'Decimal separator',
	TenPower: 'Power of ten',
	ArrowLeft: 'Move caret left',
	ArrowRight: 'Move caret right',
	Backspace: 'Backspace',
})
