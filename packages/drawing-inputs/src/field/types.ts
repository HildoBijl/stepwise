import type { ComponentType, KeyboardEvent, ReactNode } from 'react'
import type { SxProps, Theme } from '@mui/material'

import type { DrawingFigureProps } from '@step-wise/drawing'
import type { FormDomainValues, FormInputValue, FormInputValues } from '@step-wise/form'
import type { FieldFeedback, InputFieldOptions } from '@step-wise/input-components'

import type { DrawingGesture, DrawingInputContextValue, DrawingObjectId, DrawingSelectionMode } from '../pointer/index.ts'
import type { SnapTarget } from '../snapping/index.ts'

// Combination of InputState and selection: the state edited by the user.
export type DrawingEdit<TState> = {
	readonly inputState: TState
	readonly selection?: Iterable<DrawingObjectId>
}

export type DrawingClipboardOptions<TState> = {
	readonly copy?: (state: TState, selection: ReadonlySet<DrawingObjectId>) => string | undefined
	readonly paste?: (state: TState, text: string) => DrawingEdit<TState> | undefined
}

// Options for the DrawingInput component, including field options and drawing options.
export type DrawingSelectionOptions<TState> = {
	readonly mode?: DrawingSelectionMode
	readonly getIds: (state: TState) => Iterable<DrawingObjectId>
	readonly hitTest: (state: TState, gesture: Extract<DrawingGesture, { kind: 'select' }>) => Iterable<DrawingObjectId>
	readonly deleteSelected?: (state: TState, selection: ReadonlySet<DrawingObjectId>) => TState
	readonly showDeleteButton?: boolean | ((state: TState, selection: ReadonlySet<DrawingObjectId>) => boolean)
	readonly deleteLabel?: string
}

// The editor object passed to the DrawingInput children function.
export type DrawingInputEditor<TState, TValue> = DrawingInputContextValue & {
	readonly inputState: TState
	readonly inputValue: TValue
	readonly selection: ReadonlySet<DrawingObjectId>
	readonly previewSelection: ReadonlySet<DrawingObjectId>
	readonly feedback: FieldFeedback | undefined
	readonly setSelection: (selection: Iterable<DrawingObjectId>) => void
	readonly commit: (edit: DrawingEdit<TState>) => void
	readonly undo: () => boolean
	readonly redo: () => boolean
	readonly canUndo: boolean
	readonly canRedo: boolean
}

// The props for the DrawingInput component, including field options and drawing options.
export type DrawingInputProps<
	TState,
	TValue extends FormInputValue,
	TDomain = unknown,
	TInputs extends FormInputValues = FormInputValues,
	TDomains extends FormDomainValues = FormDomainValues,
> = InputFieldOptions<TState, TValue, TDomain, TInputs, TDomains> & Omit<DrawingFigureProps,
	'children' | 'onKeyDown' | 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerLeave' | 'onPointerCancel' | 'onLostPointerCapture'
> & {
	readonly 'aria-label': string
	readonly sx?: SxProps<Theme>
	readonly DrawingComponent?: ComponentType<DrawingFigureProps>
	readonly snappers?: readonly SnapTarget[] | ((state: TState) => readonly SnapTarget[])
	readonly applySnapping?: boolean | ((state: TState) => boolean)
	readonly snapDistance?: number
	readonly snapOnDrag?: boolean
	readonly selection?: DrawingSelectionOptions<TState>
	readonly clipboard?: DrawingClipboardOptions<TState>
	readonly onDraw?: (state: TState, gesture: Extract<DrawingGesture, { kind: 'draw' }>) => DrawingEdit<TState> | void
	readonly onGestureStart?: (state: TState, gesture: DrawingGesture) => Iterable<DrawingObjectId> | void
	readonly onKeyDown?: (event: KeyboardEvent<HTMLDivElement>, editor: DrawingInputEditor<TState, TValue>) => void
	readonly children?: ReactNode | ((editor: DrawingInputEditor<TState, TValue>) => ReactNode)
}
