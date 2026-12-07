// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { scrollTargetAboveDock, useKeyboardViewport } from './keyboardViewport.ts'

it('updates the dock offset when the visual viewport moves without resizing', () => {
	const visualViewport = Object.assign(new EventTarget(), { width: 400, height: 500, offsetTop: 0 })
	vi.stubGlobal('visualViewport', visualViewport)
	vi.stubGlobal('innerHeight', 800)
	try {
		const { result } = renderHook(useKeyboardViewport)
		expect(result.current).toEqual({ width: 400, height: 500, top: 0, bottom: 300 })

		act(() => {
			visualViewport.offsetTop = 300
			visualViewport.dispatchEvent(new Event('scroll'))
		})
		expect(result.current).toEqual({ width: 400, height: 500, top: 300, bottom: 0 })
	} finally {
		vi.unstubAllGlobals()
	}
})

it('scrolls a covered editor by only the amount needed inside its scroll container', () => {
	const container = document.createElement('div')
	container.style.overflowY = 'auto'
	const editor = document.createElement('input')
	container.append(editor)
	document.body.append(container)
	try {
		const bounds = vi.spyOn(editor, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 140, 100, 30))
		scrollTargetAboveDock(editor, 150, 0)
		expect(container.scrollTop).toBe(28)

		bounds.mockReturnValue(new DOMRect(0, 112, 100, 30))
		scrollTargetAboveDock(editor, 150, 0)
		expect(container.scrollTop).toBe(28)
	} finally {
		container.remove()
	}
})
