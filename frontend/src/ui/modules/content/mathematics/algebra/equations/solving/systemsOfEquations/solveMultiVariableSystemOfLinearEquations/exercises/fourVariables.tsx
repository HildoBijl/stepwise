import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { InputGroup } from '@step-wise/input-components'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.systemsOfEquations.solveMultiVariableSystemOfLinearEquations.exercises.fourVariables
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, eq1, eq2 } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the system of equations <BMList><BMPart>{eq1},</BMPart><BMPart>{eq2}.</BMPart></BMList> Solve this system for <M>{variables.x}</M> and <M>{variables.y}</M>, expressing them both in <M>{variables.w}</M> and <M>{variables.z}</M>. Simplify your results as much as possible.</Translation></Par>
		<StepInputArea>
			<InputGroup>
				<ExpressionInput fieldId="x" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} />
				<ExpressionInput fieldId="y" prefix={<M>{variables.y}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} />
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const isolateVariable = {
	Problem({ solution: { variables, eq1 } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the first equation <M>{eq1}</M> for <M>{variables.x}</M>.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="eq1Solution" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, eq1Solution } }: Content['Solution']) {
		return <Par><Translation>We bring all terms without <M>{variables.x}</M> to the right and subsequently divide by <M>{variables.a}</M>. The solution follows as <BM>{variables.x} = {eq1Solution}.</BM></Translation></Par>
	},
}

// Step 2.
const substituteSolution = {
	Problem({ solution: { variables, eq2 } }: Content['Problem']) {
		return <>
			<Par><Translation>Insert your solution for <M>{variables.x}</M> into the second equation <M>{eq2}</M>.</Translation></Par>
			<StepInputArea><EquationInput fieldId="eq2Substituted" preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, eq1Solution, eq2Substituted } }: Content['Solution']) {
		return <Par><Translation>We replace every <M>{variables.x}</M> by <M>{eq1Solution}</M>, where we apply brackets where needed. The result is <BM>{eq2Substituted}.</BM></Translation></Par>
	},
}

// Step 3.
const solveSecondVariable = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the new equation for <M>{variables.y}</M>.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="y" prefix={<M>{variables.y}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, eq2SubstitutedStep1, eq2SubstitutedStep2, eq2SubstitutedStep3, eq2SubstitutedStep4, y } }: Content['Solution']) {
		return <Par><Translation>We first get rid of the fraction: we multiply all terms by <M>{variables.a}</M>. This results in <BM>{eq2SubstitutedStep1}.</BM> Next, we expand the brackets to get <BM>{eq2SubstitutedStep2}.</BM> If we leave all terms with <M>{variables.y}</M> on the left and move all terms without <M>{variables.y}</M> to the right, then we get <BM>{eq2SubstitutedStep3}.</BM> Merging sum terms turns this into <BM>{eq2SubstitutedStep4}.</BM> The solution follows as <BM>{variables.y} = {y}.</BM></Translation></Par>
	},
}

// Step 4.
const solveFirstVariable = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Insert the resulting value for <M>{variables.y}</M> into the solution for <M>{variables.x}</M> and simplify the outcome.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="x" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, eq1, eq2, eq1Solution, x, xRaw, y } }: Content['Solution']) {
		return <Translation>
			<Par>In an earlier step we found that <BM>{variables.x} = {eq1Solution}.</BM> If we insert <M>{variables.y} = {y}</M> into this, we get <BM>{variables.x} = {xRaw}.</BM> This can be simplified to <BM>{variables.x} = {x}.</BM> The solution of the system of equations then is <M>{variables.x} = {x}</M> and <M>{variables.y} = {y}</M>.</Par>
			<Par>To check if this solution is correct, we can insert these values into the original equations. So we write
				<BMList>
					<BMPart>{eq1.substitute(variables.x, x).substitute(variables.y, y)},</BMPart>
					<BMPart>{eq2.substitute(variables.x, x).substitute(variables.y, y)}.</BMPart>
				</BMList>
				If we simplify this, we see that both sides of each equation indeed come out as equal, which means that the solution is correct.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [isolateVariable, substituteSolution, solveSecondVariable, solveFirstVariable],
})
