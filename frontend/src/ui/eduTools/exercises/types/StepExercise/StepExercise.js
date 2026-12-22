// The StepExercise is an Exercise that can be split into parts. It must be passed a (main) Problem and then a steps array [{ Problem, Solution }]. Optional is a getFeedback parameter to extract feedback from input.

import React, { useState, useEffect } from 'react'

import { last } from '@step-wise/js-utils'
import { readFieldGradeReport } from '@step-wise/grading'
import { hasPreviousInputAtStep } from '@step-wise/input-exercises'
import { TranslationArea } from '@step-wise/i18n'

import { useUserId } from 'api'
import { VerticalAdjuster } from 'ui/components'
import { useFormData, useFeedbackInput, FormPart } from 'ui/form'

import { useExerciseData } from '../../containers'
import { ExerciseWrapper } from '../../wrappers'
import { ProblemContainer, SolutionContainer, ExerciseButtons, ContinuationButtons, MainFeedback } from '../../parts'
import { getAllFieldInputsFeedback } from '../../feedback'

import { Steps } from './Steps'

export function StepExercise(props) {
	return <ExerciseWrapper getFeedback={props.getFeedback || stepExerciseGetFeedback}>
		<StepExerciseInner {...props} />
	</ExerciseWrapper>
}

function StepExerciseInner({ Problem: MainProblem, steps }) {
	const exerciseData = useExerciseData()
	const { instance, parameters, state, history, startNewExercise, example, inspection } = exerciseData
	const userId = useUserId()
	const [expandSolution, setExpandSolution] = useState(false)
	const { isAllInputEqual, focusFirstField } = useFormData()
	const feedbackInput = useFeedbackInput()

	// After rendering the exercise or a new submission, focus the first field.
	const lastEventId = last(history, { allowOutOfBounds: true })?.id
	useEffect(() => {
		if (inspection || state.done) return undefined
		const timeoutIndex = setTimeout(focusFirstField)
		return () => clearTimeout(timeoutIndex)
	}, [MainProblem, state, lastEventId, inspection, focusFirstField])

	// Determine what to show.
	const hasMainProblemActions = hasPreviousInputAtStep(instance, 0, userId)
	const doneWithMainProblem = state.done || state.split
	const readOnly = inspection ? true : (example ? state.split : doneWithMainProblem)
	const showInputSpace = !state.split && (!inspection || hasMainProblemActions)
	const showMainFeedback = showInputSpace && (state.solved || state.split || isAllInputEqual(feedbackInput))

	return <>
		<ProblemContainer activeProblem={!state.split} problemStep={0} example={example} refresh={example && startNewExercise}>
			<FormPart part={0} readOnly={readOnly} showInputSpace={showInputSpace} showHints={!doneWithMainProblem}>
				<VerticalAdjuster>
					<TranslationArea name="mainProblem">
						<MainProblem {...parameters} />
					</TranslationArea>
				</VerticalAdjuster>
			</FormPart>
			<MainFeedback display={showMainFeedback} />
			{state.split ? null : <ExerciseButtons stepwise={true} />}
		</ProblemContainer>
		{!expandSolution && !example && !inspection ? <SolutionContainer problemStep={0} scrollTarget={{ part: 'problem', step: 1 }} display={!!state.done && !state.split} onClick={() => setExpandSolution(true)} rotateIcon={false} /> : null}{/* This is a clickable dummy to expand the solution after the main problem has been solved directly. */}
		<Steps steps={steps} forceDisplay={expandSolution} />
		<ContinuationButtons />
	</>
}

function stepExerciseGetFeedback(data) {
	// If a getSolution parameter is present (which is for most exercises) then give input on each individual field.
	if (data.shared?.getSolution)
		return getAllFieldInputsFeedback(data)

	const feedback = {}
	for (const key of Object.keys(data.report ?? {})) {
		if (data.state.split ? !/^step[1-9]\d*main$/.test(key) : key !== 'main') continue
		const verdict = readFieldGradeReport(data.report, key)
		if (verdict) feedback[key] = verdict.correct
	}
	return feedback
}
