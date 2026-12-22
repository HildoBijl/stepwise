import { useLayoutEffect, useState } from 'react'

type KeyboardViewport = { width: number, widthWithoutScrollbar: number, height: number, top: number, bottom: number }

// Hook that tracks the bounds of the keyboard viewport.
export function useKeyboardViewport(): KeyboardViewport | undefined {
	const [viewport, setViewport] = useState<KeyboardViewport>()
	useLayoutEffect(() => {
		const visual = window.visualViewport
		const update = () => {
			const width = visual?.width ?? window.innerWidth
			const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth)
			const widthWithoutScrollbar = visual ? width + scrollbarWidth / visual.scale : width
			const height = visual?.height ?? window.innerHeight
			const top = visual?.offsetTop ?? 0
			const bottom = Math.max(0, window.innerHeight - top - height)
			setViewport(current => current?.width === width && current.widthWithoutScrollbar === widthWithoutScrollbar && current.height === height && current.top === top && current.bottom === bottom ? current : { width, widthWithoutScrollbar, height, top, bottom })
		}
		update()
		window.addEventListener('resize', update)
		visual?.addEventListener('resize', update)
		// Panning the visual viewport can change its bottom edge without resizing it.
		visual?.addEventListener('scroll', update)
		return () => {
			window.removeEventListener('resize', update)
			visual?.removeEventListener('resize', update)
			visual?.removeEventListener('scroll', update)
		}
	}, [])
	return viewport
}

// Ensure that the given target is visible above the keyboard.
export function scrollTargetAboveDock(target: HTMLElement, dockTop: number, viewportTop: number): void {
	// Calculate how much space is left between the target and the keyboard dock's top. If it's enough, do nothing.
	const spacing = 8
	const bounds = target.getBoundingClientRect()
	let remaining = Math.min(bounds.bottom + spacing - dockTop, bounds.top - viewportTop - spacing)
	if (remaining <= 0) return

	// See if there's a view to measure.
	const document = target.ownerDocument
	const root = document.scrollingElement ?? document.documentElement
	const view = document.defaultView
	if (!view) return

	// Walk through parents of each element and ask it to scroll up. Track how much it scrolled, until we've scrolled enough.
	for (let element = target.parentElement; element && element !== root && remaining > 0; element = element.parentElement) {
		if (!/^(auto|scroll|overlay)$/.test(view.getComputedStyle(element).overflowY)) continue
		const previous = element.scrollTop
		element.scrollTop += remaining
		remaining -= element.scrollTop - previous
	}
	if (remaining > 0) root.scrollTop += remaining
}
