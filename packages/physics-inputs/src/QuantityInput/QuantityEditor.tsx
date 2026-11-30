import { type ClipboardEvent, type MouseEvent, useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Box } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'
import { useVirtualKeyboard, useVirtualKeyboardTarget } from '@step-wise/input-components'

import type { EditingOptions } from '../PrecisionNumberInput/editing.ts'
import { PrecisionNumberExpression, precisionNumberSelectionStyles } from '../PrecisionNumberInput/PrecisionNumberExpression.tsx'
import { PrecisionNumberKeyboard } from '../PrecisionNumberInput/PrecisionNumberKeyboard.tsx'
import { getUnitSelectionStart } from '../UnitInput/editing.ts'
import { unitMessages } from '../UnitInput/fieldDefinition.tsx'
import { getVerticalOffset } from '../UnitInput/selection.ts'
import { UnitExpression } from '../UnitInput/UnitExpression.tsx'
import { UnitKeyboard } from '../UnitInput/UnitKeyboard.tsx'

import { physicsEditorStyles } from '../editorStyles.ts'
import { useEditorBeforeInput } from '../useEditorBeforeInput.ts'

import { type EditorState, type Position, type QuantityDraft, type Selection, boundSelection, caretAt, cleanQuantitySelection, copyQuantitySelection, cutQuantitySelection, editQuantity, pasteQuantity, precisionEnd, sameSelection } from './editing.ts'
import { quantityMessages } from './fieldDefinition.tsx'
import { readEditorSelection, restoreEditorSelection } from './selection.ts'

type EditorProps = EditingOptions & {
	draft: QuantityDraft
	setDraft: (draft: QuantityDraft) => void
	placeholder: string
	ariaLabel?: string
	labelId?: string
	invalid: boolean
	describedBy?: string
	readOnly: boolean
	disabled: boolean
	onRejectedPaste: () => void
}

const editorKeys = /^(?:Arrow(?:Left|Right|Up|Down)|Home|End|Backspace|Delete|[\p{L}°∘%0-9.,^*/ ·×-])$/u
const start: Position = { part: 'number', offset: 0 }
const quantityCutType = 'application/x-step-wise-quantity-cut'

export function QuantityEditor({ draft, setDraft, placeholder, ariaLabel, labelId, invalid, describedBy, readOnly, disabled, onRejectedPaste, positive, allowPower }: EditorProps) {
	const editorRef = useRef<HTMLDivElement>(null)
	const numberRef = useRef<HTMLSpanElement>(null)
	const unitRef = useRef<HTMLSpanElement>(null)
	const pendingSelection = useRef<Selection>(undefined)
	const lastCut = useRef<{ id: string, text: string, afterCut: EditorState, restored: EditorState }>(undefined)
	const [selection, setSelection] = useState(() => caretAt(start))
	const [focused, setFocused] = useState(false)
	const editable = !readOnly && !disabled
	const options = { positive, allowPower }
	const currentSelection = useMemo(() => boundSelection(draft, selection), [draft, selection])
	const { anchor, focus } = currentSelection
	const empty = !draft.precision.number && !draft.precision.power && !draft.unit
	const showPower = !!draft.precision.power || (allowPower && focused && (anchor.part === 'power' || focus.part === 'power'))
	const unitSelection = focused && (anchor.part === 'unit' || focus.part === 'unit') ? {
		anchor: anchor.part === 'unit' ? anchor.offset : getUnitSelectionStart(draft.unit),
		focus: focus.part === 'unit' ? focus.offset : getUnitSelectionStart(draft.unit),
	} : undefined
	const showUnit = !!draft.unit || unitSelection !== undefined

	const readSelection = useCallback(() => {
		const editor = editorRef.current
		const number = numberRef.current
		const unit = unitRef.current
		return editor && number ? readEditorSelection(editor, number, unit, draft) : undefined
	}, [draft])
	const currentState = (): EditorState => ({ draft, selection: pendingSelection.current ?? readSelection() ?? currentSelection })
	const apply = (state: EditorState, next: EditorState) => {
		if (next === state) return
		pendingSelection.current = next.selection
		setSelection(next.selection)
		if (next.draft !== state.draft) setDraft(next.draft)
	}
	const select = (next: Selection) => {
		const state = currentState()
		const selected = { draft, selection: next }
		apply(state, editable ? cleanQuantitySelection(selected) : selected)
	}

	useLayoutEffect(() => {
		const editor = editorRef.current
		if (!editor) return
		const sync = () => {
			if (pendingSelection.current || editor.ownerDocument.activeElement !== editor) return
			const read = readSelection()
			if (!read) return
			const state = { draft, selection: read }
			const next = editable ? cleanQuantitySelection(state) : state
			setSelection(previous => sameSelection(previous, next.selection) ? previous : next.selection)
			if (next.draft !== draft) {
				pendingSelection.current = next.selection
				setDraft(next.draft)
			}
		}
		editor.ownerDocument.addEventListener('selectionchange', sync)
		return () => editor.ownerDocument.removeEventListener('selectionchange', sync)
	}, [draft, editable, readSelection, setDraft])

	useLayoutEffect(() => {
		const next = pendingSelection.current
		if (numberRef.current && next && restoreEditorSelection(numberRef.current, unitRef.current, boundSelection(draft, next))) pendingSelection.current = undefined
	})

	const pressKey = (key: string, extend = false) => {
		const state = currentState()
		const position = state.selection.focus
		const verticalOffset = position.part === 'unit' && unitRef.current && (key === 'ArrowUp' || key === 'ArrowDown')
			? getVerticalOffset(unitRef.current, position.offset, draft.unit.indexOf('/')) : undefined
		apply(state, cleanQuantitySelection(editQuantity(state, key, options, extend, verticalOffset)))
	}
	const paste = (text: string, cutId?: string) => {
		const state = currentState()
		const cut = lastCut.current
		// Deletion can coalesce unit separators. Restore the exact draft only at the original cut position.
		if (cut && cutId === cut.id && text === cut.text && state.draft === cut.afterCut.draft && sameSelection(state.selection, cut.afterCut.selection)) {
			apply(state, cut.restored)
			return
		}
		const next = pasteQuantity(state, text, options)
		if (next) apply(state, next)
		else onRejectedPaste()
	}
	const copy = (event: ClipboardEvent<HTMLDivElement>) => {
		const state = currentState()
		const text = copyQuantitySelection(state)
		if (!text) return undefined
		event.preventDefault()
		event.clipboardData.setData('text/plain', text)
		return { state, text }
	}

	useEditorBeforeInput(editorRef, editable, pressKey, text => {
		if (text.length === 1) pressKey(text)
		else paste(text)
	})

	const panel = useVirtualKeyboard()
	const numberLabel = useTextTranslation({ ...quantityMessages, id: 'numberKeyboard', source: 'Number' })
	const unitLabel = useTextTranslation({ ...unitMessages, id: 'unitKeyboard', source: 'Units' })
	const alphabetLabel = useTextTranslation({ ...unitMessages, id: 'alphabetKeyboard', source: 'Letters' })
	const tabs = useMemo(() => {
		const state = { draft, selection: currentSelection }
		const isKeyDisabled = (key: string) => editQuantity(state, key, { positive, allowPower }) === state
		return [
			{ id: 'number', label: numberLabel, icon: '12,3', layout: <PrecisionNumberKeyboard positive={positive} allowPower={allowPower} isKeyDisabled={isKeyDisabled} /> },
			{ id: 'unit', label: unitLabel, icon: 'kg/s', layout: <UnitKeyboard isKeyDisabled={isKeyDisabled} /> },
			{ id: 'letters', label: alphabetLabel, icon: 'abc', layout: <UnitKeyboard alphabetic isKeyDisabled={isKeyDisabled} /> },
		]
	}, [draft, currentSelection, positive, allowPower, numberLabel, unitLabel, alphabetLabel])
	const keyHandler = useRef<(key: string) => void>(() => {})
	useLayoutEffect(() => {
		keyHandler.current = key => {
			editorRef.current?.focus()
			pressKey(key)
		}
	})
	const onKeyPress = useCallback((key: string) => keyHandler.current(key), [])
	const keyboard = useVirtualKeyboardTarget<HTMLDivElement>({ tabs, onKeyPress, disabled: !editable })
	const syncTab = useEffectEvent((inUnit: boolean) => {
		if (panel.anchor !== editorRef.current || !panel.isOpen) return
		if (inUnit && panel.activeTabId === 'number') panel.selectTab('unit')
		if (!inUnit && panel.activeTabId !== 'number') panel.selectTab('number')
	})
	const inUnit = focus.part === 'unit'
	useEffect(() => { syncTab(inUnit) }, [inUnit])

	const onUnitDecorationClick = (event: MouseEvent, offset: number, nextOffset = offset) => {
		if (!editable || !event.currentTarget.ownerDocument.getSelection()?.isCollapsed) return
		const { left, width } = event.currentTarget.getBoundingClientRect()
		select(caretAt({ part: 'unit', offset: event.clientX < left + width / 2 ? offset : nextOffset }))
	}

	return <Box ref={editorRef} role="textbox" tabIndex={disabled ? -1 : 0} contentEditable={editable}
		suppressContentEditableWarning inputMode="none" spellCheck={false} dir="ltr"
		aria-label={ariaLabel} aria-labelledby={labelId} aria-placeholder={placeholder} aria-invalid={invalid || undefined}
		aria-describedby={describedBy} aria-readonly={readOnly || undefined} aria-disabled={disabled || undefined}
		data-placeholder={empty && !showPower && !showUnit ? placeholder : undefined}
		onFocus={event => { setFocused(true); keyboard.onFocus(event) }}
		onBlur={event => {
			setFocused(false)
			if (empty) setSelection(caretAt(start))
			keyboard.onBlur(event)
		}}
		onClick={event => {
			const unit = unitRef.current
			if (editable && !draft.unit && unit && event.clientX > unit.getBoundingClientRect().right &&
				event.currentTarget.ownerDocument.getSelection()?.isCollapsed) {
				select(caretAt(precisionEnd(draft, showPower)))
			}
		}}
		onKeyDown={event => {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
				event.preventDefault()
				const end: Position = draft.unit ? { part: 'unit', offset: draft.unit.length } : precisionEnd(draft, showPower)
				select({ anchor: start, focus: end })
				return
			}
			if (!editable || event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return
			if (event.key === 'Enter') {
				event.preventDefault()
				event.currentTarget.closest('form')?.requestSubmit()
			} else if (editorKeys.test(event.key)) {
				event.preventDefault()
				pressKey(event.key, event.shiftKey)
			}
		}}
		onCopy={copy}
		onCut={event => {
			const copied = editable ? copy(event) : undefined
			event.preventDefault()
			if (!copied) return
			const { state, text } = copied
			const { afterCut, restored } = cutQuantitySelection(state, options)
			const id = crypto.getRandomValues(new Uint32Array(4)).join('-')
			event.clipboardData.setData(quantityCutType, id)
			lastCut.current = { id, text, afterCut, restored }
			apply(state, afterCut)
		}}
		onPaste={event => {
			event.preventDefault()
			if (editable) paste(event.clipboardData.getData('text/plain'), event.clipboardData.getData(quantityCutType))
		}}
		sx={{
			...physicsEditorStyles(disabled, focused, !!labelId),
			...precisionNumberSelectionStyles,
			'& :is([data-unit-decoration], [data-unit-empty])::selection': { backgroundColor: 'transparent', color: 'inherit' },
		}}>
		<span ref={numberRef}><PrecisionNumberExpression draft={draft.precision} showPower={showPower}
			separatorSelected={focused && showPower && (anchor.part === 'number') !== (focus.part === 'number')}
			onSeparatorClick={position => { if (editable && allowPower) select(caretAt(position)) }} /></span>
		{showUnit && <Box component="span" ref={unitRef} sx={{
			ml: '0.3em',
			// Give the empty unit its own caret line box, separate from the number's superscript.
			...(!draft.unit && { display: 'inline-block', minWidth: '0.3em' }),
			'&:has([data-unit-fraction])': { display: 'inline-block', verticalAlign: 'middle' },
		}}>
			<UnitExpression draft={draft.unit} selection={unitSelection} onDecorationClick={onUnitDecorationClick} leadingCaretAnchor />
		</Box>}
	</Box>
}
