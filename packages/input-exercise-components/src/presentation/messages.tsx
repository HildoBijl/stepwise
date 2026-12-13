import { Translation, useTextTranslation } from '@step-wise/i18n'

const address = { folder: ['packages'], catalog: 'inputExerciseComponents', allowMissingProvider: true } as const
export const sharedAddress = { ...address, group: ['shared'] } as const
const groupAddress = { ...address, group: ['attemptMode', 'group'] } as const
const monoAddress = { ...address, group: ['exerciseType', 'mono'] } as const

export const messages = {
	/*
	 * General messages.
	 */

	// Headers.
	practice: <Translation {...sharedAddress} id="practice">Practice exercise</Translation>,
	example: <Translation {...sharedAddress} id="example">Example exercise</Translation>,
	solution: <Translation {...sharedAddress} id="solution">Solution</Translation>,

	// Submission.
	check: <Translation {...sharedAddress} id="check">Submit and check</Translation>,
	submitting: <Translation {...sharedAddress} id="submitting">Submitting…</Translation>,

	// Generating.
	next: <Translation {...sharedAddress} id="next">Next exercise</Translation>,
	starting: <Translation {...sharedAddress} id="starting">Starting…</Translation>,

	// Solutions.
	insertSolution: <Translation {...sharedAddress} id="insertSolution">Insert solution</Translation>,
	loadingSolution: <Translation {...sharedAddress} id="loadingSolution">Loading solution…</Translation>,

	// Error handling.
	solutionError: <Translation {...sharedAddress} id="solutionError">The solution could not be loaded.</Translation>,
	insertError: <Translation {...sharedAddress} id="insertError">The solution could not be inserted.</Translation>,
	operationError: <Translation {...sharedAddress} id="operationError">The exercise action failed. Try again.</Translation>,

	/*
	 * Mono exercises.
	 */

	// Buttons.
	giveUp: <Translation {...monoAddress} id="giveUp">I give up</Translation>,

	/*
	 * Group mode.
	 */

	// Submission buttons.
	sendSubmission: <Translation {...groupAddress} id="sendSubmission">Send submission</Translation>,
	cancelSubmission: <Translation {...groupAddress} id="cancelSubmission">Cancel submission</Translation>,
	cancelGivingUp: <Translation {...groupAddress} id="cancelGivingUp">Cancel giving up</Translation>,
	resolveEvent: <Translation {...groupAddress} id="resolveEvent">Check submissions</Translation>,
	confirmGivingUp: <Translation {...groupAddress} id="confirmGivingUp">Confirm giving up</Translation>,
	viewSubmission: <Translation {...groupAddress} id="viewSubmission">View submission</Translation>,
	submitTheSame: <Translation {...groupAddress} id="submitTheSame">Submit the same</Translation>,

	// Status updates.
	submitted: <Translation {...groupAddress} id="submitted">Submitted:</Translation>,
	givenUp: <Translation {...groupAddress} id="givenUp">Given up:</Translation>,
	missing: <Translation {...groupAddress} id="missing">Missing:</Translation>,
	submissionsReceived: <Translation {...groupAddress} id="submissionsReceived">All submissions have been received.</Translation>,
	allGaveUp: <Translation {...groupAddress} id="allGaveUp">Everyone gave up.</Translation>,
	unequalSolution: <Translation {...groupAddress} id="unequalSolution">The above input is not equal to your submitted solution.</Translation>,
	notEnoughSubmissions: <Translation {...groupAddress} id="notEnoughSubmissions">When practicing together, at least two submissions are needed to complete an exercise. Invite a fellow student.</Translation>,
}

// Label for the regenerate exercise button.
export function useRefreshLabel() {
	return useTextTranslation({ ...sharedAddress, id: 'refreshExample', source: 'Refresh example' })
}
