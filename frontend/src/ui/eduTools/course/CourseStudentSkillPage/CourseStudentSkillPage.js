import { useState, useCallback, useMemo } from 'react'
import { useParams } from 'react-router-dom'

import { Translation, TranslationCatalog, TranslationGroup } from '@step-wise/i18n'
import { LoadingIndicator } from '@step-wise/react-components'

import { useUserWithSkills } from 'api'
import { Info, ErrorNote } from 'ui/components'

import { useSkillId } from '../../skills'
import { processStudentForCourse } from '../../courses'

import { useCourseData } from '../components'

import { ExerciseButtons, SubmissionButtons } from './ExerciseButtons'
import { SubmissionDate } from './SubmissionDate'
import { CurrentExercise } from './CurrentExercise'

export function CourseStudentSkillPage() {
	// Load in required data.
	const { studentId } = useParams()
	const { courseDefinition, loading: courseLoading, error: courseError } = useCourseData()
	const { user, loading: userLoading, error: userError } = useUserWithSkills(studentId)

	// Check if the data is already present.
	if (userLoading || courseLoading) return <LoadingIndicator />
	if (userError || courseError || !user) return <ErrorNote error={userError ?? courseError} />
	return <CourseStudentSkillPageForUser courseDefinition={courseDefinition} user={user} />
}

export function CourseStudentSkillPageForUser({ courseDefinition, user }) {
	// Load in relevant data.
	const skillId = useSkillId()
	const student = useMemo(() => processStudentForCourse(user, courseDefinition), [user, courseDefinition])
	const userSkill = student.skills.find(skill => skill.skillId === skillId)

	// Set up controllers for the buttons.
	let [exerciseIndex, setExerciseIndexRaw] = useState()
	let [submissionIndex, setSubmissionIndex] = useState()
	const setExerciseIndex = useCallback(exerciseIndex => {
		setSubmissionIndex()
		setExerciseIndexRaw(exerciseIndex)
	}, [setExerciseIndexRaw, setSubmissionIndex])
	const [showLabels, setShowLabels] = useState(true)

	// If there are no exercises, show this.
	const exercises = userSkill?.exercises ?? []
	if (exercises.length === 0)
		return <Info><Translation folder={['eduTools', 'pages']} catalog="courseStudentSkillPage" group={[]} id="noExercises">The student has not opened this skill yet. There are no exercises to show.</Translation></Info>

	// Process the data based on the indices.
	exerciseIndex = exerciseIndex ?? exercises.length - 1
	const exercise = exercises[exerciseIndex]
	const events = exercise.history
	const lastInputEventIndex = events.findLastIndex(event => event.action.type === 'input')
	submissionIndex = submissionIndex ?? lastInputEventIndex
	const event = submissionIndex !== undefined ? events[submissionIndex] : undefined

	// Render the parts of the page.
	return <TranslationCatalog folder={['eduTools', 'pages']} name="courseStudentSkillPage">
		<TranslationGroup path="buttons">
			<ExerciseButtons {...{ exerciseIndex, setExerciseIndex, userSkill, showLabels, setShowLabels }} />
			<SubmissionButtons {...{ exerciseIndex, submissionIndex, setSubmissionIndex, userSkill, showLabels }} />
		</TranslationGroup>
		<SubmissionDate {...{ exercise, submissionIndex, events, event }} />
		<CurrentExercise {...{ skillId, exercise, submissionIndex }} participantId={user.id} />
	</TranslationCatalog>
}
