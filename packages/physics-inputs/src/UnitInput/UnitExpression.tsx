import { type MouseEvent, Fragment, useMemo } from 'react'
import { Box } from '@mui/material'

import { interpretPrefixAndUnitDefinitionString } from '@step-wise/physics-core'

import { MultiplicationDot } from '../MultiplicationDot.tsx'

import { type FactorDraft, factorText, isFactorPowerValid, parseUnitDraft } from './draft.ts'
import { type Selection, implicitNumeratorStart } from './editing.ts'

type SelectionProps = {
	selection?: Selection | undefined
	onDecorationClick?: ((event: MouseEvent, offset: number, nextOffset?: number) => void) | undefined
	leadingCaretAnchor?: boolean
}

// Render the unit inside of the editor.
export function UnitExpression({ draft, selection, onDecorationClick, leadingCaretAnchor }: SelectionProps & { draft: string }) {
	const { numerator, denominator } = useMemo(() => parseUnitDraft(draft), [draft])

	// On no denominator, render only the numerator.
	const numeratorEnd = draft.indexOf('/')
	const denominatorStart = numeratorEnd + 1
	if (numeratorEnd < 0) return <UnitProduct factors={numerator} offset={0} selection={selection} onDecorationClick={onDecorationClick} showEmptyMarkers={draft.length > 0} leadingCaretAnchor={leadingCaretAnchor} />

	// Determine whether we should add a 1 as numerator.
	const showImplicitNumerator = numeratorEnd === 0 && (!selection || selection.anchor !== selection.focus || selection.focus >= denominatorStart)
	const implicitNumeratorSelected = selection !== undefined && Math.min(selection.anchor, selection.focus) < 0

	// Render the numerator and denominator.
	return <Box component="span" data-unit-fraction sx={{ display: 'inline-grid', textAlign: 'center', verticalAlign: 'top', lineHeight: 1.15, fontSize: '0.9em', minWidth: '1em', '& sup': { verticalAlign: '0.53em' } }}>
		<Box component="span" sx={{ borderBottom: '1px solid', borderColor: 'info.main', px: '0.2em', pt: '0.12em', pb: '0.09em' }}>
			{showImplicitNumerator && <Box component="span" data-unit-decoration data-unit-offset={implicitNumeratorStart} data-unit-length={1} contentEditable={false} sx={implicitNumeratorSelected ? { bgcolor: 'Highlight', color: 'HighlightText' } : { color: 'info.main' }}>1</Box>}
			<UnitProduct factors={numerator} offset={0} selection={selection} onDecorationClick={onDecorationClick} showEmptyMarkers={numeratorEnd > 0} />
		</Box>
		<Box component="span" sx={{ px: '0.2em', pt: '0.12em', lineHeight: 1 }}>
			<UnitProduct factors={denominator} offset={denominatorStart} selection={selection} onDecorationClick={onDecorationClick} />
		</Box>
	</Box>
}

function UnitProduct({ factors, offset, selection, onDecorationClick, showEmptyMarkers = true, leadingCaretAnchor }: SelectionProps & { factors: FactorDraft[], offset: number, showEmptyMarkers?: boolean }) {
	let start = offset
	return factors.map((factor, index) => {
		const factorStart = start
		start += factorText(factor).length + 1
		return <Fragment key={index}>
			{index > 0 && <Box component="span" contentEditable={false} sx={{ color: 'info.main' }} onClick={onDecorationClick && ((event: MouseEvent) => onDecorationClick(event, factorStart - 1, factorStart))}>
				{' '}<MultiplicationDot />{' '}
			</Box>}
			<UnitFactor factor={factor} offset={factorStart} selection={selection} onDecorationClick={onDecorationClick} showEmptyMarker={showEmptyMarkers} leadingCaretAnchor={leadingCaretAnchor && index === 0} />
		</Fragment>
	})
}

function UnitFactor({ factor, offset, selection, onDecorationClick, showEmptyMarker, leadingCaretAnchor }: SelectionProps & { factor: FactorDraft, offset: number, showEmptyMarker: boolean }) {
	const { text, power } = factor
	const { valid, prefix, unit } = interpretPrefixAndUnitDefinitionString(text)
	const powerStart = offset + text.length + 1
	const showPower = power !== undefined && (!!power || selection?.anchor === powerStart || selection?.focus === powerStart)
	const base = !text && showEmptyMarker
		? <EmptyUnitText offset={offset} active={selection?.anchor === offset && selection.focus === offset} onDecorationClick={onDecorationClick} />
		: <UnitText offset={offset} text={text} caretAnchor={leadingCaretAnchor} />
	return <Box component="span" sx={{ color: text && !valid ? 'error.main' : 'info.main' }}>
		{valid && prefix.original
			? <><UnitText offset={offset} text={prefix.original} faded caretAnchor={leadingCaretAnchor} /><UnitText offset={offset + prefix.original.length} text={unit.original} /></>
			: base}
		{showPower && <Box component="sup" sx={{
			// Give the exponent its own line box so the native caret uses its font size at offset zero.
			display: 'inline-block', fontSize: '0.7em', lineHeight: 1, verticalAlign: '0.65em',
			color: power && !isFactorPowerValid(power) ? 'error.main' : undefined,
		}}>
			<UnitText offset={powerStart} text={power} caretAnchor />
		</Box>}
	</Box>
}

function EmptyUnitText({ offset, active, onDecorationClick }: { offset: number, active: boolean, onDecorationClick: SelectionProps['onDecorationClick'] }) {
	return <Box component="span" data-unit-active-slot={active || undefined} sx={{ display: 'inline-block', position: 'relative', width: '0.75em', textAlign: 'center' }} onClick={onDecorationClick && ((event: MouseEvent) => onDecorationClick(event, offset))}>
		<UnitText offset={offset} text="" />
		<Box component="span" data-unit-missing-base data-unit-decoration aria-hidden="true" contentEditable={false} sx={{
			position: 'absolute', inset: 0, opacity: active ? 0 : 0.35, pointerEvents: 'none', userSelect: 'none',
			'&::before': { content: '"□"', fontFamily: 'KaTeX_AMS, serif' }
		}} />
	</Box>
}

function UnitText({ offset, text, faded = false, caretAnchor = false }: { offset: number, text: string, faded?: boolean, caretAnchor?: boolean }) {
	const hasCaretAnchor = caretAnchor || !text
	return <span data-unit-offset={offset} data-unit-length={text.length} data-unit-empty={!text || undefined}
		data-unit-caret-anchor={hasCaretAnchor || undefined} style={faded ? { opacity: 0.8 } : undefined}>
		{hasCaretAnchor ? `\u200b${text}` : text}
	</span>
}
