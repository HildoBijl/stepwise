import type { ComponentPropsWithoutRef } from 'react'

import { useVirtualKeyboard } from './useVirtualKeyboard.ts'

type VirtualKeyboardKeyProps = Omit<ComponentPropsWithoutRef<'button'>, 'type'> & {
	keyValue: string
}

// A button that represents a key on the virtual keyboard. When clicked, it calls the pressKey function from the virtual keyboard context with the specified keyValue.
export function VirtualKeyboardKey({ keyValue, disabled, onMouseDown, onClick, ...props }: VirtualKeyboardKeyProps) {
	const keyboard = useVirtualKeyboard()
	return <button
		{...props}
		type="button"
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
