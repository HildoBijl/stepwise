import { createContext, useContext } from 'react'
import { useParams } from 'react-router-dom'

import { useSkillLevels, useCourse } from 'api'

import { analyzeCourseProgress } from '../../courses'

const CourseContext = createContext(null)
export function CourseProvider({ children }) {
	// Load the course from the database.
	const { courseCode } = useParams()
	const { course, loading, error } = useCourse(courseCode)

	// Depending on if the data is there, set up an empty provider or a provider loading further data.
	if (loading || error || !course)
		return <CourseContext.Provider value={{ loading, error, course: null, courseDefinition: null, skillLevelSet: null, skillLevelsLoaded: false, analysis: null }}>{children}</CourseContext.Provider>
	return <CourseProviderInner course={course}>{children}</CourseProviderInner>
}

function CourseProviderInner({ course, children }) {
	// Analyse the course for the specific user.
	const { courseDefinition } = course
	const skillLevelSet = useSkillLevels(courseDefinition.allSkillIds)
	const skillLevelsLoaded = courseDefinition.allSkillIds.every(skillId => skillLevelSet.hasSkillLevel(skillId))
	const analysis = analyzeCourseProgress(courseDefinition, skillLevelSet)
	return <CourseContext.Provider value={{ course, courseDefinition, skillLevelSet, skillLevelsLoaded, analysis }}>{children}</CourseContext.Provider>
}

export function useCourseData() {
	return useContext(CourseContext)
}

export function useIsCourseTeacher() {
	return useCourseData()?.course?.subscription?.role === 'teacher'
}
