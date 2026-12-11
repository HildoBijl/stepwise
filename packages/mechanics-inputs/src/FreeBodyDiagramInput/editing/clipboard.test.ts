import { expect, it } from 'vitest'

import { createForce, createMoment } from '@step-wise/engineering-mechanics'
import { freeBodyDiagramInputValueAdapter } from '@step-wise/mechanics-value-types'

import { createLoadClipboard } from './clipboard.ts'

const force = createForce({ position: [1, 2], angle: Math.PI / 2 })
const moment = createMoment({ position: [3, 4], clockwise: true })

it('copies selected loads using the shared input format and selects pasted copies', () => {
	const clipboard = createLoadClipboard(true)
	const text = clipboard.copy!([force, moment], new Set([1]))!
	expect(JSON.parse(text)).toEqual(freeBodyDiagramInputValueAdapter.toInputValue([moment]).value)
	expect(clipboard.paste!([force, moment], text)).toEqual({ inputState: [force, moment, moment], selection: [2] })
})

it('rejects invalid input and moments when the field is force-only', () => {
	const clipboard = createLoadClipboard(false)
	expect(clipboard.paste!([], 'plain text')).toBeUndefined()
	expect(clipboard.paste!([], '[{}]')).toBeUndefined()
	expect(clipboard.paste!([], JSON.stringify(freeBodyDiagramInputValueAdapter.toInputValue([force, moment]).value))).toBeUndefined()
})
