import { type KeyboardEvent, type PointerEvent, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Box } from '@mui/material'

import { deepEqual } from '@step-wise/js-utils'
import type { ExpressionValue } from '@step-wise/math-input-value'
import { type InputHistoryEditKind, useDisplayOnlyCopy, useInputHistory, useVirtualKeyboardTarget } from '@step-wise/input-components'

import { copyExpression, pasteExpression } from './clipboard.ts'
import { type EditOptions, editExpression } from './editing.ts'
import { type Geometry, hitTest, measureEditor, verticalPosition } from './geometry.ts'
import { useMathKeyboardTabs } from './MathKeyboard.tsx'
import { readDisplaySelection } from './readDisplaySelection.ts'
import { renderMath } from './renderMath.ts'
import { type EditorState, type Position, at, boundSelection, caretAt, cleanEmptyScripts, endOf, getGroup, getStops, positionKey, samePosition, sameSelection, selectedRange } from './tree.ts'

type Props = EditOptions & {
	centered: boolean
	draft: ExpressionValue
	setDraft: (value: ExpressionValue) => void
	placeholder: string
	ariaLabel?: string
	labelId?: string
	describedBy?: string
	invalid: boolean
	validating: boolean
	readOnly: boolean
	displayOnly: boolean
	disabled: boolean
	onRejectedPaste: () => void
	decimal: string
}

const emptyGeometry: Geometry = { carets: [], highlights: [] }

export function MathEditor({ draft, setDraft, placeholder, ariaLabel, labelId, describedBy, invalid, validating, readOnly, displayOnly, disabled, onRejectedPaste, notation, features, decimal, centered, allowEquals }: Props) {
	const editorRef = useRef<HTMLDivElement>(null)
	const contentRef = useRef<HTMLSpanElement>(null)
	const expectedDraft = useRef(draft)
	const dragging = useRef(false)
	const [isFocused, setFocused] = useState(false)
	const focused = !displayOnly && isFocused
	const [selection, setSelection] = useState(() => caretAt(endOf(draft)))
	const [geometry, setGeometry] = useState(emptyGeometry)
	const options = { notation, features, allowEquals }
	const editable = !readOnly && !displayOnly && !disabled
	const currentSelection = useMemo(() => boundSelection(draft, selection), [draft, selection])
	const state = { draft, selection: currentSelection }

	const applySnapshot = (next: EditorState) => {
		setSelection(next.selection)
		if (next.draft !== draft) {
			expectedDraft.current = next.draft
			setDraft(next.draft)
		}
	}
	const history = useInputHistory<EditorState>({ restore: applySnapshot, areSnapshotsEqual: (a, b) => sameSelection(a.selection, b.selection) && deepEqual(a.draft, b.draft) })
	const reset = useEffectEvent(() => {
		history.reset()
		setSelection(caretAt(endOf(draft)))
	})
	useLayoutEffect(() => {
		if (expectedDraft.current !== draft) {
			expectedDraft.current = draft
			reset()
		}
	}, [draft])

	const rendered = useMemo(() => renderMath(draft, word => notation.command(word)?.kind === 'function', decimal), [draft, notation, decimal])
	const markup = useMemo(() => ({ __html: rendered.html }), [rendered])
	const stopIndexes = useMemo(() => new Map(getStops(draft).map((position, index) => [positionKey(position), index])), [draft])
	useLayoutEffect(() => {
		const content = contentRef.current
		if (!content || displayOnly) return
		const measure = () => setGeometry(measureEditor(content, rendered.markers, stopIndexes))
		measure()
		const view = content.ownerDocument.defaultView
		const observer = typeof view?.ResizeObserver === 'function' ? new view.ResizeObserver(measure) : undefined
		observer?.observe(content)
		const fonts = content.ownerDocument.fonts
		fonts?.addEventListener('loadingdone', measure)
		return () => {
			observer?.disconnect()
			fonts?.removeEventListener('loadingdone', measure)
		}
	}, [displayOnly, rendered, stopIndexes])

	useEffect(() => {
		if (displayOnly) editorRef.current?.blur()
	}, [displayOnly])

	useDisplayOnlyCopy(editorRef, displayOnly, (_editor, range) => {
		const content = contentRef.current
		const selection = content && readDisplaySelection(content, range, rendered.markers, stopIndexes)
		if (selection) return copyExpression({ draft, selection }, options)
	})

	const collapsed = samePosition(currentSelection.anchor, currentSelection.focus)
	const activePlaceholder = focused && editable && collapsed
		? rendered.markers.findIndex(marker => marker.centeredPlaceholder && samePosition(marker.start, currentSelection.focus))
		: -1
	const caret = geometry.carets.find(entry => samePosition(entry.position, currentSelection.focus))?.rect
	const focus = currentSelection.focus
	// Distinguish the last stop under a radical from the next stop in the parent expression.
	const insideRadicalEnd = activePlaceholder < 0 && focus.path.at(-1)?.slot === 'radicand' &&
		samePosition(focus, endOf(getGroup(draft, focus.path), focus.path))
	useLayoutEffect(() => {
		const editor = editorRef.current
		const content = contentRef.current
		if (!focused || !caret || !editor || !content) return
		const left = content.getBoundingClientRect().left + caret.x - editor.getBoundingClientRect().left
		const margin = 4
		if (left < margin) editor.scrollLeft += left - margin
		else if (left > editor.clientWidth - margin) editor.scrollLeft += left - editor.clientWidth + margin
	}, [caret, focused])

	const applyEdit = (next: EditorState, kind?: InputHistoryEditKind) => {
		if (state.draft === next.draft && sameSelection(state.selection, next.selection)) return
		const cleaned = editable ? cleanEmptyScripts(next) : next
		if (kind && next.draft !== draft) {
			// Empty scripts are temporary caret positions and should never become undo checkpoints by themselves.
			const before = cleanEmptyScripts(state, false)
			const after = cleanEmptyScripts(cleaned, false)
			if (deepEqual(before.draft, after.draft)) history.breakGroup()
			else history.recordEdit({ before, after, kind })
		} else history.breakGroup()
		applySnapshot(cleaned)
	}

	const getNext = (key: string, extend = false): EditorState => {
		if (key !== 'ArrowUp' && key !== 'ArrowDown') return editExpression(state, key, options, extend)
		const target = verticalPosition(draft, geometry.carets, currentSelection.focus, key === 'ArrowUp')
		return target ? { draft, selection: extend ? { ...currentSelection, focus: target } : caretAt(target) } : state
	}

	const pressKey = (key: string, extend = false) => {
		const next = getNext(key, extend)
		const removing = key === 'Backspace' || key === 'Delete'
		const newSlot = next.selection.focus.path.length > currentSelection.focus.path.length
		const kind = !collapsed || newSlot || key === ' ' || key === '=' && currentSelection.focus.path.length === 0 ? 'atomic' : removing ? 'deleting' : 'typing'
		applyEdit(next, kind)
	}

	const paste = (text: string) => {
		const next = pasteExpression(state, text, options)
		if (next) applyEdit(next, 'atomic')
		else onRejectedPaste()
	}

	const beforeInput = useEffectEvent((event: InputEvent) => {
		if (!editable || event.defaultPrevented || history.handleBeforeInput(event)) return
		event.preventDefault()
		if (event.inputType === 'deleteContentBackward') pressKey('Backspace')
		else if (event.inputType === 'deleteContentForward') pressKey('Delete')
		else if (event.data && event.inputType.startsWith('insert')) {
			if (Array.from(event.data).length === 1) pressKey(event.data)
			else paste(event.data)
		}
	})
	useLayoutEffect(() => {
		const editor = editorRef.current
		if (!editor) return
		const handle = (event: InputEvent) => beforeInput(event)
		editor.addEventListener('beforeinput', handle)
		return () => editor.removeEventListener('beforeinput', handle)
	}, [])

	const tabs = useMathKeyboardTabs(notation, features.algebra, features.greek, key => getNext(key) === state, decimal)
	const keyboard = useVirtualKeyboardTarget<HTMLDivElement>({
		tabs,
		disabled: !editable,
		onKeyPress: key => {
			editorRef.current?.focus()
			pressKey(key)
		},
		onFocusLeave: () => {
			dragging.current = false
			history.breakGroup()
			setFocused(false)
			if (editable) {
				const cleaned = cleanEmptyScripts(state, false)
				if (cleaned !== state) applySnapshot(cleaned)
			}
		},
	})

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const { key } = event
		if (editable && history.handleKeyDown(event)) return
		if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'a') {
			event.preventDefault()
			history.breakGroup()
			applyEdit({ draft, selection: { anchor: at([]), focus: endOf(draft) } })
			return
		}
		if (event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return
		if (key === 'Enter' && editable) {
			event.preventDefault()
			event.currentTarget.closest('form')?.requestSubmit()
		} else if (['Home', 'End', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key) ||
			editable && (key === 'Backspace' || key === 'Delete' || Array.from(key).length === 1)) {
			event.preventDefault()
			pressKey(key, event.shiftKey)
		}
	}

	const pointerPosition = (event: PointerEvent<HTMLDivElement>) => {
		const bounds = contentRef.current?.getBoundingClientRect()
		return bounds && hitTest(geometry.carets, event.clientX - bounds.left, event.clientY - bounds.top)
	}
	const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
		if (event.button !== 0 || disabled) return
		event.preventDefault()
		event.currentTarget.focus({ preventScroll: true })
		const position = pointerPosition(event) ?? endOf(draft)
		const anchor = event.shiftKey ? currentSelection.anchor : position
		dragging.current = true
		history.breakGroup()
		applyEdit({ draft, selection: { anchor, focus: position } })
		event.currentTarget.setPointerCapture?.(event.pointerId)
	}

	const [start, end] = selectedRange(draft, currentSelection)
	const index = (position: Position) => stopIndexes.get(positionKey(position)) ?? -1
	const first = index(start), last = index(end)
	const selected = !focused || collapsed ? [] : geometry.highlights.filter(segment => index(segment.start) >= first && index(segment.end) <= last)
	const highlights = selected.filter(({ rect }, index) => !selected.some(({ rect: outer }, other) => {
		if (outer.width * outer.height < rect.width * rect.height) return false
		if (outer.width === rect.width && outer.height === rect.height && other >= index) return false
		return outer.x <= rect.x && outer.y <= rect.y && outer.x + outer.width >= rect.x + rect.width && outer.y + outer.height >= rect.y + rect.height
	}))
	const empty = draft.length === 1 && draft[0] === ''
	return <Box ref={editorRef} role={displayOnly ? 'group' : 'textbox'} tabIndex={displayOnly || disabled ? -1 : 0} dir="ltr"
		aria-label={ariaLabel} aria-labelledby={labelId}
		aria-placeholder={displayOnly ? undefined : placeholder} aria-invalid={invalid || undefined} aria-busy={validating || undefined}
		aria-describedby={describedBy} aria-readonly={!displayOnly && readOnly || undefined} aria-disabled={disabled || undefined}
		contentEditable={displayOnly ? undefined : editable} suppressContentEditableWarning inputMode="none" spellCheck={false}
		data-placeholder={!displayOnly && empty ? placeholder : undefined}
		onFocus={event => {
			if (displayOnly) {
				event.currentTarget.blur()
				return
			}
			setFocused(true)
			keyboard.onFocus(event)
		}}
		onBlur={keyboard.onBlur}
		onKeyDown={displayOnly ? undefined : onKeyDown}
		onPointerDown={displayOnly ? undefined : onPointerDown}
		onPointerMove={event => {
			if (displayOnly || !dragging.current) return
			const target = pointerPosition(event)
			if (target) applyEdit({ draft, selection: { anchor: currentSelection.anchor, focus: target } })
		}}
		onPointerUp={() => { dragging.current = false }}
		onPointerCancel={() => { dragging.current = false }}
		onLostPointerCapture={() => { dragging.current = false }}
		onCopy={displayOnly ? undefined : event => {
			if (event.defaultPrevented) return
			const text = copyExpression(state, options)
			if (!text) return
			event.preventDefault()
			event.clipboardData.setData('text/plain', text)
		}}
		onCut={event => {
			event.preventDefault()
			const text = copyExpression(state, options)
			if (!editable || !text) return
			event.clipboardData.setData('text/plain', text)
			applyEdit(editExpression(state, 'Delete', options), 'atomic')
		}}
		onPaste={event => {
			event.preventDefault()
			if (editable) paste(event.clipboardData.getData('text/plain'))
		}}
		sx={theme => ({
			position: 'relative', width: '100%', minWidth: 0, minHeight: '1.6em', py: '0.2em',
			...(centered && { display: 'flex', alignItems: 'center' }),
			overflowX: 'auto', scrollbarWidth: 'none', whiteSpace: 'nowrap', outline: 0,
			caretColor: 'transparent', userSelect: displayOnly ? 'text' : 'none', cursor: disabled ? 'default' : 'text',
			touchAction: displayOnly ? 'auto' : 'pan-y',
			'& .katex-mathml': { userSelect: 'none' },
			'&[data-placeholder]::before': {
				content: 'attr(data-placeholder)', position: 'absolute', pointerEvents: 'none',
				...(centered && { insetInline: 0, textAlign: 'center' }),
				opacity: labelId && !focused ? 0 : 0.3,
				transition: theme.transitions.create('opacity', { duration: 200 }),
			},
			'& .katex-display': { m: 0, textAlign: 'left' },
			'& .MathEditor-emptySlot': { opacity: 0.35 },
			...(activePlaceholder >= 0 && { [`& [data-math-marker="${activePlaceholder}"] .MathEditor-emptySlot`]: { visibility: 'hidden' } }),
			'@keyframes mathCaretBlink': { '50%': { opacity: 0 } },
		})}>
		<Box ref={contentRef} component="span" sx={{
			position: 'relative', display: 'inline-block', verticalAlign: 'middle',
			...(centered && { flexShrink: 0, marginInline: 'auto' }),
		}}>
			<Box component="span" contentEditable={displayOnly ? undefined : false} dangerouslySetInnerHTML={markup} />
			{highlights.map(({ rect }, index) => <Box key={index} aria-hidden="true" sx={{
				position: 'absolute', pointerEvents: 'none', bgcolor: 'Highlight', opacity: 0.23,
				left: rect.x, top: rect.y, width: rect.width, height: rect.height,
			}} />)}
			{focused && editable && collapsed && caret && <Box aria-hidden="true" data-math-caret sx={{
				position: 'absolute', pointerEvents: 'none', width: '1px', bgcolor: 'text.primary',
				left: caret.x - (insideRadicalEnd ? 2 : 0), top: caret.y, height: caret.height,
				animation: 'mathCaretBlink 1.1s step-end infinite',
				'@media (prefers-reduced-motion: reduce)': { animation: 'none' },
			}} />}
		</Box>
	</Box>
}
