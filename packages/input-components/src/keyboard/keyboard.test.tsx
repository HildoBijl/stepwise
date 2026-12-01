// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { VirtualKeyboardProvider, VirtualKeyboardKey, useVirtualKeyboard, useVirtualKeyboardTarget } from './index.ts'

function Editor({ name, onKeyPress, onFocusLeave, disabled = false }: {
	name: string
	onKeyPress: (key: string) => void
	onFocusLeave?: () => void
	disabled?: boolean
}) {
	const target = useVirtualKeyboardTarget<HTMLInputElement>({
		layout: <VirtualKeyboardKey keyValue={name}>{name} key</VirtualKeyboardKey>,
		onKeyPress,
		onFocusLeave,
		disabled,
	})
	return <input {...target} aria-label={name} readOnly={disabled} />
}

function Panel() {
	const { anchor, isOpen, layout, tabs, activeTabId, panelProps, selectTab, setOpen } = useVirtualKeyboard()
	return <div {...panelProps} hidden={!anchor}>
		{tabs?.map(tab => <button key={tab.id} type="button" aria-label={tab.label} aria-expanded={isOpen && activeTabId === tab.id} onClick={() => selectTab(tab.id)}>{tab.icon}</button>)}
		<button type="button" onClick={() => setOpen(!isOpen)}>Toggle keyboard</button>
		{isOpen && layout}
	</div>
}

afterEach(cleanup)

describe('virtual keyboard', () => {
	it('names standard keys using the provider labels and supports per-key overrides', () => {
		render(<VirtualKeyboardProvider keyLabels={{ Backspace: 'Wissen', ArrowLeft: 'Links' }}>
			<VirtualKeyboardKey keyValue="Backspace" />
			<VirtualKeyboardKey keyValue="ArrowRight" />
			<VirtualKeyboardKey keyValue="ArrowLeft" aria-label="Previous character" />
			<VirtualKeyboardKey keyValue="ArrowLeft" aria-labelledby="left-key-label" />
			<span id="left-key-label">Move back one character</span>
			<VirtualKeyboardKey keyValue="2" />
			<VirtualKeyboardKey keyValue="custom">Custom key</VirtualKeyboardKey>
		</VirtualKeyboardProvider>)

		expect(screen.getByRole('button', { name: 'Wissen' })).toBeTruthy()
		expect(screen.getByRole('button', { name: 'Move caret right' })).toBeTruthy()
		expect(screen.getByRole('button', { name: 'Previous character' })).toBeTruthy()
		expect(screen.getByRole('button', { name: 'Move back one character' })).toBeTruthy()
		expect(screen.getByRole('button', { name: '2' })).toBeTruthy()
		expect(screen.getByRole('button', { name: 'Custom key' })).toBeTruthy()
	})

	it('selects each target’s tab layout and opens it from a collapsed panel', () => {
		const onKeyPress = vi.fn()
		function TabbedEditor() {
			const target = useVirtualKeyboardTarget<HTMLInputElement>({
				tabs: [
					{ id: 'number', label: 'Number', icon: '123', layout: <VirtualKeyboardKey keyValue="1">1</VirtualKeyboardKey> },
					{ id: 'unit', label: 'Unit', icon: 'm/s', layout: <VirtualKeyboardKey keyValue="m">m</VirtualKeyboardKey> },
				],
				onKeyPress,
			})
			return <input {...target} aria-label="Quantity" />
		}
		render(<VirtualKeyboardProvider><TabbedEditor /><Panel /></VirtualKeyboardProvider>)
		act(() => screen.getByRole('textbox', { name: 'Quantity' }).focus())
		const numberTab = screen.getByRole('button', { name: 'Number' })
		const unitTab = screen.getByRole('button', { name: 'Unit' })
		expect(unitTab.textContent).toBe('m/s')
		expect(screen.queryByRole('button', { name: 'm' })).toBeNull()
		fireEvent.click(unitTab)
		expect(unitTab.getAttribute('aria-expanded')).toBe('true')
		fireEvent.click(screen.getByRole('button', { name: 'm' }))
		fireEvent.click(numberTab)
		expect(screen.queryByRole('button', { name: 'm' })).toBeNull()
		fireEvent.click(screen.getByRole('button', { name: '1' }))
		expect(onKeyPress.mock.calls).toEqual([['m'], ['1']])
	})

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
		const onFocusLeave = vi.fn()
		const onSubmit = vi.fn(event => event.preventDefault())
		render(<form onSubmit={onSubmit}>
			<VirtualKeyboardProvider>
				<Editor name="Answer" onKeyPress={onKeyPress} onFocusLeave={onFocusLeave} />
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
		expect(onFocusLeave).not.toHaveBeenCalled()

		fireEvent.click(toggle)
		expect(document.activeElement).toBe(editor)
		expect(screen.queryByRole('button', { name: 'Answer key' })).toBeNull()
		expect(onFocusLeave).not.toHaveBeenCalled()

		fireEvent.click(toggle)
		act(() => screen.getByRole('button', { name: 'Answer key' }).focus())
		act(() => screen.getByRole('button', { name: 'Outside' }).focus())
		expect(screen.queryByRole('button', { name: 'Toggle keyboard' })).toBeNull()
		expect(onFocusLeave).toHaveBeenCalledTimes(1)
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
