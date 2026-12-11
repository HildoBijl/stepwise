import { freeBodyDiagramValueTypes } from '@step-wise/mechanics-value-types'

import { freeBodyDiagramWithPhysicsValueTypes, vectorWithPhysicsValueTypes } from '#mechanicsValueTypes'

import { createExerciseBuilders } from './support.ts'

export const mechanicsExerciseBuilders = {
	freeBodyDiagram: createExerciseBuilders(freeBodyDiagramValueTypes),
	freeBodyDiagramPhysics: createExerciseBuilders(freeBodyDiagramWithPhysicsValueTypes),
	vectorPhysics: createExerciseBuilders(vectorWithPhysicsValueTypes),
}

export { createExerciseBuilders, createStepExerciseMetadata } from './support.ts'
