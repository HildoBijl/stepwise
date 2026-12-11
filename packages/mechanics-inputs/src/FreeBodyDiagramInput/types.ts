import type { ReactNode } from 'react'

import type { DrawingInputProps } from '@step-wise/drawing-inputs'
import type { Load, NamedLoad } from '@step-wise/engineering-mechanics'
import type { FormFieldDomainValidator, LiveValidation } from '@step-wise/form'
import type { VectorLike } from '@step-wise/geometry'
import type { FreeBodyDiagramInputValue } from '@step-wise/mechanics-value-types'

export type FreeBodyDiagramDomainValidator = FormFieldDomainValidator<Load[], FreeBodyDiagramInputValue, Load[]>

export type FreeBodyDiagramInputProps = Omit<DrawingInputProps<Load[], FreeBodyDiagramInputValue, Load[]>,
	'definition' | 'aria-label' | 'children' | 'clipboard' | 'onDraw' | 'onGestureStart' | 'onKeyDown' | 'selection'
> & {
	readonly 'aria-label'?: string
	readonly children?: ReactNode
	readonly required?: boolean
	readonly allowedPoints?: readonly VectorLike[]
	readonly allowMoments?: boolean
	readonly minimumDragDistance?: number
	readonly maximumMomentDistance?: number
	readonly liveValidation?: LiveValidation
	readonly validateDomainValue?: FreeBodyDiagramDomainValidator
	readonly getLoadNames?: (loads: Load[]) => readonly NamedLoad[]
}
