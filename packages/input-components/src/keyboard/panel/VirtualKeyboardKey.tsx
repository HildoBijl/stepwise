import type { ComponentPropsWithoutRef } from 'react'

import { type KeyboardKeyLabels, defaultKeyboardKeyLabels } from './keyLabels.ts'
import { useVirtualKeyboard } from './useVirtualKeyboard.ts'

type VirtualKeyboardKeyProps = Omit<ComponentPropsWithoutRef<'button'>, 'type'> & {
	keyValue: string
	tone?: 'secondary'
}

// A button that represents a key on the virtual keyboard. When clicked, it calls the pressKey function from the virtual keyboard context with the specified keyValue.
export function VirtualKeyboardKey({ keyValue, tone, disabled, onMouseDown, onClick, 'aria-label': ariaLabel, ...props }: VirtualKeyboardKeyProps) {
	const keyboard = useVirtualKeyboard()
	const label = ariaLabel ?? (props['aria-labelledby'] ? undefined : getKeyLabel(keyValue, keyboard.keyLabels))
	return <button
		{...props}
		type="button"
		data-key-tone={tone}
		aria-label={label}
		disabled={disabled || !keyboard.isOpen}
		onMouseDown={event => {
			onMouseDown?.(event)
			if (event.button === 0) event.preventDefault() // Keep pointer activation from moving the editor's focus or caret to the button.
		}}
		onClick={event => {
			onClick?.(event)
			if (!event.defaultPrevented) keyboard.pressKey(keyValue)
		}}
	/>
}

function getKeyLabel(key: string, keyLabels: KeyboardKeyLabels | undefined): string | undefined {
	const label = keyLabels?.[key] ?? (defaultKeyboardKeyLabels as KeyboardKeyLabels)[key]
	if (typeof label === 'string') return label
	return /^\d$/.test(key) ? key : undefined
}
