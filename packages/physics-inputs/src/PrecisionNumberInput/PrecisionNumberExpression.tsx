import { Box } from '@mui/material'

import { defaultTexDisplayOptions } from '@step-wise/physics-core'

import { MultiplicationDot } from '../MultiplicationDot.tsx'

import type { EditorDraft, EditorPosition } from './editing.ts'
import { emptyPart } from './selection.ts'

const displayText = (value: string) => value.replace('-', '−').replace('.', defaultTexDisplayOptions.decimalSeparator) || emptyPart

export const precisionNumberSelectionStyles = (displayOnly: boolean) => ({
	'& sup[data-part="power"]': { fontSize: '0.72em', lineHeight: 0 },
	'& [data-empty-part]::selection': { backgroundColor: 'transparent', color: 'inherit' },
	...(!displayOnly && { '& :is([data-separator], [data-separator] *)::selection': { backgroundColor: 'transparent', color: 'inherit' } }),
})

type ExpressionProps = {
	draft: EditorDraft
	showPower: boolean
	separatorSelected?: boolean
	onSeparatorClick?: (position: EditorPosition) => void
}

export function PrecisionNumberExpression({ draft, showPower, separatorSelected, onSeparatorClick }: ExpressionProps) {
	return <>
		<span data-part="number" data-empty-part={!draft.number || undefined}>{displayText(draft.number)}</span>
		{showPower && <>
			<Box component="span" data-separator contentEditable={false} sx={theme => separatorSelected
				? { bgcolor: 'Highlight', color: 'HighlightText' }
				: { color: `color-mix(in srgb, currentColor 50%, ${theme.palette.text.secondary})` }}
				onClick={onSeparatorClick && (event => {
					const separator = event.currentTarget
					if (!separator.ownerDocument.getSelection()?.isCollapsed) return
					const { left, width } = separator.getBoundingClientRect()
					onSeparatorClick(event.clientX < left + width / 2 ? { part: 'number', offset: draft.number.length } : { part: 'power', offset: 0 })
				})}>{' '}<MultiplicationDot />{' 10'}</Box>
			<sup data-part="power" data-empty-part={!draft.power || undefined}>{displayText(draft.power)}</sup>
		</>}
	</>
}
