import { type MouseEvent, Fragment } from 'react'
import { Box } from '@mui/material'

import { interpretPrefixAndUnitDefinitionString } from '@step-wise/physics-core'

import { type FactorDraft, type UnitDraft, factorText, isFactorPowerValid, productText } from './draft.ts'
import type { Selection } from './editing.ts'

type SelectionProps = {
	selection: Selection | undefined
	onBoundaryClick: (event: MouseEvent, offset: number) => void
}

export function UnitExpression({ draft, selection, onBoundaryClick }: SelectionProps & { draft: UnitDraft }) {
	const numeratorEnd = productText(draft.numerator).length
	const denominatorStart = numeratorEnd + 1
	const inDenominator = selection !== undefined && Math.max(selection.anchor, selection.focus) >= denominatorStart
	const showFraction = draft.denominator.some(({ text, power }) => text || power) || (draft.denominator.length > 0 && inDenominator)
	if (!showFraction) return <UnitProduct factors={draft.numerator} offset={0} selection={selection} onBoundaryClick={onBoundaryClick} />

	return <Box component="span" sx={{ display: 'inline-grid', textAlign: 'center', verticalAlign: 'middle', lineHeight: '1.15', fontSize: '0.9em', minWidth: '1em' }}>
		<Box component="span" sx={{ borderBottom: '1px solid', borderColor: 'info.main', px: '0.2em' }}>
			{numeratorEnd === 0 && (!selection || selection.focus >= denominatorStart) && <span data-unit-decoration contentEditable={false}>1</span>}
			<UnitProduct factors={draft.numerator} offset={0} selection={selection} onBoundaryClick={onBoundaryClick} />
		</Box>
		<Box component="span" sx={{ px: '0.2em' }}>
			<UnitProduct factors={draft.denominator} offset={denominatorStart} selection={selection} onBoundaryClick={onBoundaryClick} />
		</Box>
	</Box>
}

function UnitProduct({ factors, offset, selection, onBoundaryClick }: SelectionProps & { factors: FactorDraft[], offset: number }) {
	let start = offset
	return factors.map((factor, index) => {
		const factorStart = start
		start += factorText(factor).length + 1
		return <Fragment key={index}>
			{index > 0 && <span data-unit-decoration contentEditable={false} onClick={event => onBoundaryClick(event, factorStart - 1)}>{' · '}</span>}
			<UnitFactor factor={factor} offset={factorStart} selection={selection} />
		</Fragment>
	})
}

function UnitFactor({ factor, offset, selection }: { factor: FactorDraft, offset: number, selection: Selection | undefined }) {
	const { text, power } = factor
	const { valid, prefix, unit } = interpretPrefixAndUnitDefinitionString(text)
	const powerStart = offset + text.length + 1
	const showPower = power !== undefined && (!!power || selection?.anchor === powerStart || selection?.focus === powerStart)
	return <Box component="span" sx={{ color: text && !valid ? 'error.main' : 'info.main' }}>
		{valid && prefix.original
			? <><UnitText offset={offset} text={prefix.original} faded /><UnitText offset={offset + prefix.original.length} text={unit.original} /></>
			: <UnitText offset={offset} text={text} />}
		{showPower && <Box component="sup" sx={{ fontSize: '0.7em', lineHeight: 0, color: power && !isFactorPowerValid(power) ? 'error.main' : undefined }}>
			<UnitText offset={powerStart} text={power} />
		</Box>}
	</Box>
}

function UnitText({ offset, text, faded = false }: { offset: number, text: string, faded?: boolean }) {
	return <span data-unit-offset={offset} data-unit-length={text.length} data-unit-empty={!text || undefined} style={faded ? { opacity: 0.8 } : undefined}>
		{text || '\u200b'}
	</span>
}
