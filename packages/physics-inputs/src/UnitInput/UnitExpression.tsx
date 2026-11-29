import { type MouseEvent, Fragment } from 'react'
import { Box } from '@mui/material'

import { interpretPrefixAndUnitDefinitionString } from '@step-wise/physics-core'

import { type FactorDraft, type UnitDraft, factorText, isFactorPowerValid, productText } from './draft.ts'
import { type Selection, implicitNumeratorStart } from './editing.ts'

type SelectionProps = {
	selection: Selection | undefined
	onDecorationClick: (event: MouseEvent, offset: number, nextOffset?: number) => void
}

export function UnitExpression({ draft, selection, onDecorationClick }: SelectionProps & { draft: UnitDraft }) {
	const numeratorEnd = productText(draft.numerator).length
	const denominatorStart = numeratorEnd + 1
	if (draft.denominator.length === 0) return <UnitProduct factors={draft.numerator} offset={0} selection={selection} onDecorationClick={onDecorationClick} showEmptyMarkers={numeratorEnd > 0} />
	const showImplicitNumerator = numeratorEnd === 0 && (!selection || selection.anchor !== selection.focus || selection.focus >= denominatorStart)
	const implicitNumeratorSelected = selection !== undefined && Math.min(selection.anchor, selection.focus) < 0

	return <Box component="span" data-unit-fraction sx={{
		display: 'inline-grid', textAlign: 'center', verticalAlign: 'top',
		lineHeight: 1.15, fontSize: '0.9em', minWidth: '1em',
		'& sup': { verticalAlign: '0.53em' },
	}}>
		<Box component="span" sx={{ borderBottom: '1px solid', borderColor: 'info.main', px: '0.2em', pt: '0.12em', pb: '0.09em' }}>
			{showImplicitNumerator && <Box component="span" data-unit-decoration data-unit-offset={implicitNumeratorStart} data-unit-length={1} contentEditable={false}
				sx={implicitNumeratorSelected ? { bgcolor: 'Highlight', color: 'HighlightText' } : { color: 'info.main' }}>1</Box>}
			<UnitProduct factors={draft.numerator} offset={0} selection={selection} onDecorationClick={onDecorationClick} showEmptyMarkers={numeratorEnd > 0} />
		</Box>
		<Box component="span" sx={{ px: '0.2em', pt: '0.12em', lineHeight: 1 }}>
			<UnitProduct factors={draft.denominator} offset={denominatorStart} selection={selection} onDecorationClick={onDecorationClick} />
		</Box>
	</Box>
}

function UnitProduct({ factors, offset, selection, onDecorationClick, showEmptyMarkers = true }: SelectionProps & { factors: FactorDraft[], offset: number, showEmptyMarkers?: boolean }) {
	let start = offset
	return factors.map((factor, index) => {
		const factorStart = start
		start += factorText(factor).length + 1
		return <Fragment key={index}>
			{index > 0 && <span contentEditable={false} onClick={event => onDecorationClick(event, factorStart - 1, factorStart)}>
				{' '}<Box component="span" sx={{ position: 'relative', top: 'calc(0.22em - 1px)', fontSize: '1.75em', lineHeight: 0, color: 'info.main' }}>·</Box>{' '}
			</span>}
			<UnitFactor factor={factor} offset={factorStart} selection={selection} onDecorationClick={onDecorationClick} showEmptyMarker={showEmptyMarkers} />
		</Fragment>
	})
}

function UnitFactor({ factor, offset, selection, onDecorationClick, showEmptyMarker }: SelectionProps & { factor: FactorDraft, offset: number, showEmptyMarker: boolean }) {
	const { text, power } = factor
	const { valid, prefix, unit } = interpretPrefixAndUnitDefinitionString(text)
	const powerStart = offset + text.length + 1
	const showPower = power !== undefined && (!!power || selection?.anchor === powerStart || selection?.focus === powerStart)
	const base = !text && showEmptyMarker
		? <EmptyUnitText offset={offset} active={selection?.focus === offset} onDecorationClick={onDecorationClick} />
		: <UnitText offset={offset} text={text} />
	return <Box component="span" sx={{ color: text && !valid ? 'error.main' : 'info.main' }}>
		{valid && prefix.original
			? <><UnitText offset={offset} text={prefix.original} faded /><UnitText offset={offset + prefix.original.length} text={unit.original} /></>
			: base}
		{showPower && <Box component="sup" sx={{
			// Give the exponent its own line box so the native caret uses its font size at offset zero.
			display: 'inline-block', fontSize: '0.7em', lineHeight: 1, verticalAlign: '0.65em',
			color: power && !isFactorPowerValid(power) ? 'error.main' : undefined,
		}}>
			<UnitText offset={powerStart} text={power} exponent />
		</Box>}
	</Box>
}

function EmptyUnitText({ offset, active, onDecorationClick }: { offset: number, active: boolean, onDecorationClick: SelectionProps['onDecorationClick'] }) {
	return <Box component="span" sx={{ display: 'inline-block', position: 'relative', width: '0.5em', textAlign: 'center' }}
		onClick={event => onDecorationClick(event, offset)}>
		<UnitText offset={offset} text="" />
		<Box component="span" data-unit-missing-base data-unit-decoration aria-hidden="true" contentEditable={false}
			sx={{ position: 'absolute', inset: 0, opacity: active ? 0 : 0.35, pointerEvents: 'none', userSelect: 'none', '&::before': { content: '"?"' } }} />
	</Box>
}

function UnitText({ offset, text, faded = false, exponent = false }: { offset: number, text: string, faded?: boolean, exponent?: boolean }) {
	return <span data-unit-offset={offset} data-unit-length={text.length} data-unit-empty={!text || undefined}
		data-unit-exponent={exponent || undefined} style={faded ? { opacity: 0.8 } : undefined}>
		{/* The zero-width character gives the native caret a position inside the raised text run. */}
		{exponent ? `\u200b${text}` : text || '\u200b'}
	</span>
}
