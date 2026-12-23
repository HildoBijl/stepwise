import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { useLocalStorageState } from '@step-wise/react-utils'
import { LoadingIndicator } from '@step-wise/react-components'

import { isStudentCourse, isTeacherCourse, useIsAdmin, useUser } from 'api'
import { usePaths } from 'ui/routingTools'
import { ErrorNote } from 'ui/components'

import { useCourseData } from '../components'
import { CoursePageForExternal } from './CoursePageForExternal'
import { CoursePageForStudent } from './CoursePageForStudent'
import { CoursePageForTeacher } from './CoursePageForTeacher'
import { CourseSettingsPageForUnsubscribedUser } from '../CourseSettingsPage'

export function CoursePage() {
	const { loading, error, course } = useCourseData()

	// If we are on the addCourse URL, and the user is already subscribed to the course, then adjust the URL to the regular course URL. (This is usually called right upon subscribing to a course.)
	const location = useLocation()
	const paths = usePaths()
	const navigate = useNavigate()
	useEffect(() => {
		if (course?.subscription && location.pathname.includes('/addCourse/'))
			navigate(paths.course({ courseCode: course.code }), { replace: true })
	}, [course, location, paths, navigate])

	// When we don't have the data, show a relevant indication of what's going on.
	if (loading)
		return <LoadingIndicator />
	if (error || !course)
		return <ErrorNote error={error} />
	return <CoursePageForCourse course={course} />
}

function CoursePageForCourse({ course }) {
	const [studentView] = useLocalStorageState(`${course.code}StudentView`)
	const user = useUser()
	const isAdmin = useIsAdmin()

	// When we do have data, determine what page to show.
	if (!user)
		return <CoursePageForExternal />
	if (isAdmin || isTeacherCourse(course))
		return studentView ? <CoursePageForStudent /> : <CoursePageForTeacher />
	if (isStudentCourse(course))
		return <CoursePageForStudent />
	return <CourseSettingsPageForUnsubscribedUser />
}
