import { type ValueTypes, combineValueTypes } from '@step-wise/value-types'
import type { InputDependency, InputExerciseParameters, InputExerciseSolution, MonoExercise, MonoExerciseSpec, StepExercise, StepExerciseSpec, WithMonoExerciseSolution, WithStepExerciseSolution } from '@step-wise/input-exercises'
import { mathematicsValueTypes } from '@step-wise/mathematics-value-types'
import { buildMonoExercise as buildBaseMonoExercise, buildStepExercise as buildBaseStepExercise, createStepExerciseMetadata, getInput } from '@step-wise/input-exercises'

export function buildMonoExercise<TParameters extends InputExerciseParameters = InputExerciseParameters, TSolution extends InputExerciseSolution = InputExerciseSolution, TInputDependency = InputDependency>(
	spec: WithMonoExerciseSolution<MonoExerciseSpec<TParameters, TSolution, TInputDependency>>,
): WithMonoExerciseSolution<MonoExercise<TParameters, TSolution, TInputDependency>> {
	return buildBaseMonoExercise({ ...spec, valueTypes: addMathematicsValueTypes(spec.valueTypes) })
}

export function buildStepExercise<TParameters extends InputExerciseParameters = InputExerciseParameters, TSolution extends InputExerciseSolution = InputExerciseSolution, TInputDependency = InputDependency>(spec: WithStepExerciseSolution<StepExerciseSpec<TParameters, TSolution, TInputDependency>>): WithStepExerciseSolution<StepExercise<TParameters, TSolution, TInputDependency>>
export function buildStepExercise<TParameters extends InputExerciseParameters = InputExerciseParameters, TSolution extends InputExerciseSolution = InputExerciseSolution, TInputDependency = InputDependency>(spec: StepExerciseSpec<TParameters, TSolution, TInputDependency>): StepExercise<TParameters, TSolution, TInputDependency>
export function buildStepExercise<TParameters extends InputExerciseParameters = InputExerciseParameters, TSolution extends InputExerciseSolution = InputExerciseSolution, TInputDependency = InputDependency>(spec: StepExerciseSpec<TParameters, TSolution, TInputDependency>): StepExercise<TParameters, TSolution, TInputDependency> {
	return buildBaseStepExercise({ ...spec, valueTypes: addMathematicsValueTypes(spec.valueTypes) })
}

function addMathematicsValueTypes(valueTypes?: ValueTypes): ValueTypes {
	return valueTypes === undefined ? mathematicsValueTypes : combineValueTypes(mathematicsValueTypes, valueTypes)
}

export { createStepExerciseMetadata, getInput }
