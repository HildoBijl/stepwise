import type { DrawingView } from '@step-wise/drawing'
import type { DrawingClipboardOptions } from '@step-wise/drawing-inputs'

export type CircleValue = { center: [number, number], radius: number }

export const circleView = { type: 'identity', width: 400, height: 300 } satisfies DrawingView
export const minimumCircleRadius = 10

export const circleClipboard: DrawingClipboardOptions<CircleValue[]> = {
	copy(circles, selection) {
		const selectedCircles = circles.filter((_, index) => selection.has(index))
		if (!selectedCircles.length) return undefined
		return JSON.stringify({ type: 'Circles', value: selectedCircles })
	},
	paste(circles, text) {
		const pastedCircles = parseCircles(text)
		if (!pastedCircles) return undefined
		return {
			inputState: [...circles, ...pastedCircles],
			selection: pastedCircles.map((_, index) => circles.length + index),
		}
	},
}

function parseCircles(text: string): CircleValue[] | undefined {
	let parsed: unknown
	try {
		parsed = JSON.parse(text)
	} catch {
		return undefined
	}

	if (!parsed || typeof parsed !== 'object' || !('type' in parsed) || parsed.type !== 'Circles' || !('value' in parsed)) return undefined
	const { value } = parsed
	if (!Array.isArray(value) || !value.length || !value.every(isCircle)) return undefined
	return value.map(({ center: [x, y], radius }) => ({ center: [x, y], radius }))
}

function isCircle(value: unknown): value is CircleValue {
	if (!value || typeof value !== 'object' || !('center' in value) || !('radius' in value)) return false
	const { center, radius } = value
	if (!Array.isArray(center) || center.length !== 2 || !center.every(Number.isSafeInteger)) return false
	const [x, y] = center
	return x >= 0 && x <= circleView.width && y >= 0 && y <= circleView.height
		&& typeof radius === 'number' && Number.isSafeInteger(radius) && radius >= minimumCircleRadius
}
