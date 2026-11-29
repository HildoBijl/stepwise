// @vitest-environment jsdom

import { expect, it, vi } from 'vitest'

import { scrollTargetAboveDock } from './keyboardViewport.ts'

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
