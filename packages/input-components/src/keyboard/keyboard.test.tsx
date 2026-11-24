// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { VirtualKeyboardProvider, VirtualKeyboardKey, useVirtualKeyboard, useVirtualKeyboardTarget } from './index.ts'

function Editor({ name, onKeyPress, disabled = false }: {
	name: string
	onKeyPress: (key: string) => void
	disabled?: boolean
}) {
	const target = useVirtualKeyboardTarget<HTMLInputElement>({
		layout: <VirtualKeyboardKey keyValue={name}>{name} key</VirtualKeyboardKey>,
		onKeyPress,
		disabled,
	})
	return <input {...target} aria-label={name} readOnly={disabled} />
}

function Panel() {
	const { anchor, isOpen, layout, panelProps, setOpen } = useVirtualKeyboard()
	return <div {...panelProps} hidden={!anchor}>
		<button type="button" onClick={() => setOpen(!isOpen)}>Toggle keyboard</button>
		{isOpen && layout}
	</div>
}

afterEach(cleanup)

describe('virtual keyboard', () => {
	it('routes button presses to the focused editor and follows changes to its layout and handler', () => {
		const first = vi.fn()
		const second = vi.fn()
		const updated = vi.fn()
		function Example({ name = 'Second', onKeyPress = second }: { name?: string, onKeyPress?: (key: string) => void }) {
			return <VirtualKeyboardProvider defaultOpen>
				<Editor name="First" onKeyPress={first} />
				<Editor name={name} onKeyPress={onKeyPress} />
				<Panel />
			</VirtualKeyboardProvider>
		}
		const { rerender } = render(<Example />)

		const editor = screen.getByRole('textbox', { name: 'First' })
		act(() => editor.focus())
		const key = screen.getByRole('button', { name: 'First key' })
		expect(fireEvent.mouseDown(key, { button: 0 })).toBe(false)
		fireEvent.click(key)
		expect(document.activeElement).toBe(editor)
		expect(first).toHaveBeenCalledExactlyOnceWith('First')

		act(() => screen.getByRole('textbox', { name: 'Second' }).focus())
		fireEvent.click(screen.getByRole('button', { name: 'Second key' }))
		expect(second).toHaveBeenCalledExactlyOnceWith('Second')

		rerender(<Example name="Updated" onKeyPress={updated} />)
		fireEvent.click(screen.getByRole('button', { name: 'Updated key' }))
		expect(updated).toHaveBeenCalledExactlyOnceWith('Updated')
	})

	it('preserves the target while focus is in the panel and returns focus when it closes', () => {
		const onKeyPress = vi.fn()
		const onSubmit = vi.fn(event => event.preventDefault())
		render(<form onSubmit={onSubmit}>
			<VirtualKeyboardProvider>
				<Editor name="Answer" onKeyPress={onKeyPress} />
				<Panel />
				<button type="button">Outside</button>
			</VirtualKeyboardProvider>
		</form>)

		const editor = screen.getByRole('textbox')
		act(() => editor.focus())
		const toggle = screen.getByRole('button', { name: 'Toggle keyboard' })
		act(() => toggle.focus())
		fireEvent.click(toggle)
		const key = screen.getByRole('button', { name: 'Answer key' })
		act(() => key.focus())
		fireEvent.click(key)
		expect(onKeyPress).toHaveBeenCalledExactlyOnceWith('Answer')
		expect(onSubmit).not.toHaveBeenCalled()

		fireEvent.click(toggle)
		expect(document.activeElement).toBe(editor)
		expect(screen.queryByRole('button', { name: 'Answer key' })).toBeNull()

		fireEvent.click(toggle)
		act(() => screen.getByRole('button', { name: 'Answer key' }).focus())
		act(() => screen.getByRole('button', { name: 'Outside' }).focus())
		expect(screen.queryByRole('button', { name: 'Toggle keyboard' })).toBeNull()
	})

	it('releases an active editor when it is disabled or removed', () => {
		const onKeyPress = vi.fn()
		function Example({ disabled = false, remove = false }: { disabled?: boolean, remove?: boolean }) {
			return <VirtualKeyboardProvider defaultOpen>
				{!remove && <Editor name="Answer" onKeyPress={onKeyPress} disabled={disabled} />}
				<Panel />
			</VirtualKeyboardProvider>
		}
		const { rerender } = render(<Example />)
		act(() => screen.getByRole('textbox').focus())
		expect(screen.getByRole('button', { name: 'Answer key' })).toBeTruthy()
		rerender(<Example disabled />)
		expect(screen.queryByRole('button', { name: 'Answer key' })).toBeNull()

		rerender(<Example />)
		act(() => {
			screen.getByRole('textbox').blur()
			screen.getByRole('textbox').focus()
		})
		expect(screen.getByRole('button', { name: 'Answer key' })).toBeTruthy()
		rerender(<Example remove />)
		expect(screen.queryByRole('button', { name: 'Answer key' })).toBeNull()
	})
})
