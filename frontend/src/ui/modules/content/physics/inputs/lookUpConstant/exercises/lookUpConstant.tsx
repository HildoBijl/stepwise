import type { ReactNode } from 'react'

import { exercises } from '@step-wise/exercises'
import { M } from '@step-wise/math-display'
import { Translation, useTextTranslation } from '@step-wise/i18n'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'
import { QuantityInput } from '@step-wise/physics-inputs'

import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

import { tableValues } from '../References'

// Definition.
const lookUpConstant = exercises.physics.inputs.lookUpConstant.exercises.lookUpConstant
type Content = MonoExerciseComponentData<typeof lookUpConstant>

// Problem.
function Problem({ parameters: { constant } }: Content['Problem']) {
	const constantDescription = useTextTranslation({ group: ['references', 'constants'], id: constant, source: tableValues[constant].name })
	return <>
		<p><Translation id="text">Look up {{ constantDescription } as unknown as ReactNode} <M>{tableValues[constant].symbol}</M>.</Translation></p>
		<QuantityInput fieldId="ans" prefix={<M>{constant} =</M>} label={<Translation id="label">Enter the constant here</Translation>} />
	</>
}

// Solution.
function Solution({ parameters: { constant } }: Content['Solution']) {
	return <p><Translation>As can be looked up in the attachment, the value of <M>{tableValues[constant].symbol}</M> is <M>{tableValues[constant].value}</M>.</Translation></p>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(lookUpConstant, { Problem, Solution })
