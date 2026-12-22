import { Translation, useTextTranslation } from '@step-wise/i18n'

const address = { folder: ['packages'], catalog: 'inputExerciseComponents', allowMissingProvider: true } as const
const sharedAddress = { ...address, group: ['shared', 'shared'] } as const
const sharedMonoAddress = { ...address, group: ['shared', 'mono'] } as const
const sharedStepAddress = { ...address, group: ['shared', 'step'] } as const
const soloAddress = { ...address, group: ['solo', 'shared'] } as const
const soloStepAddress = { ...address, group: ['solo', 'step'] } as const
const groupAddress = { ...address, group: ['group', 'shared'] } as const
const groupStepAddress = { ...address, group: ['group', 'step'] } as const

export const messages = {
	/*
	 * Shared across attempt modes.
	 */

	// Shared across exercise types.
	practice: <Translation {...sharedAddress} id="practice">Practice exercise</Translation>,
	solution: <Translation {...sharedAddress} id="solution">Solution</Translation>,
	submitting: <Translation {...sharedAddress} id="submitting">Submitting…</Translation>,
	next: <Translation {...sharedAddress} id="next">Next exercise</Translation>,
	starting: <Translation {...sharedAddress} id="starting">Starting…</Translation>,
	loadingSolution: <Translation {...sharedAddress} id="loadingSolution">Loading solution…</Translation>,
	solutionError: <Translation {...sharedAddress} id="solutionError">The solution could not be loaded.</Translation>,
	operationError: <Translation {...sharedAddress} id="operationError">The exercise action failed. Try again.</Translation>,

	// Mono exercises.
	giveUp: <Translation {...sharedMonoAddress} id="giveUp">I give up</Translation>,

	// Step exercises.
	solveStepWise: <Translation {...sharedStepAddress} id="solveStepWise">Solve this Step-Wise</Translation>,
	giveUpStep: <Translation {...sharedStepAddress} id="giveUpStep">I give up this step</Translation>,

	/*
	 * Solo mode.
	 */

	// Shared across exercise types.
	example: <Translation {...soloAddress} id="example">Example exercise</Translation>,
	check: <Translation {...soloAddress} id="check">Submit and check</Translation>,
	insertSolution: <Translation {...soloAddress} id="insertSolution">Insert solution</Translation>,
	insertError: <Translation {...soloAddress} id="insertError">The solution could not be inserted.</Translation>,

	// Step exercises.
	tryMain: <Translation {...soloStepAddress} id="tryMain">Try the main exercise</Translation>,
	confirmSplitTitle: <Translation {...soloStepAddress} id="confirmSplitTitle">Are you sure?</Translation>,
	confirmSplitMessage: <Translation {...soloStepAddress} id="confirmSplitMessage">The goal of Step-Wise is that you can eventually solve exercises without using steps. If you give up without trying, then this counts as an incorrect submission. Your skill rating will decrease.</Translation>,
	confirmSplitCancel: <Translation {...soloStepAddress} id="confirmSplitCancel">Not yet ...</Translation>,
	showSteps: <Translation {...soloStepAddress} id="showSteps">Show steps</Translation>,

	/*
	 * Group mode.
	 */

	// Shared across exercise types.
	sendSubmission: <Translation {...groupAddress} id="sendSubmission">Send submission</Translation>,
	cancelSubmission: <Translation {...groupAddress} id="cancelSubmission">Cancel submission</Translation>,
	cancelGivingUp: <Translation {...groupAddress} id="cancelGivingUp">Cancel giving up</Translation>,
	resolveEvent: <Translation {...groupAddress} id="resolveEvent">Check submissions</Translation>,
	confirmGivingUp: <Translation {...groupAddress} id="confirmGivingUp">Confirm giving up</Translation>,
	viewSubmission: <Translation {...groupAddress} id="viewSubmission">View submission</Translation>,
	submitTheSame: <Translation {...groupAddress} id="submitTheSame">Submit the same</Translation>,
	submitted: <Translation {...groupAddress} id="submitted">Submitted:</Translation>,
	givenUp: <Translation {...groupAddress} id="givenUp">Given up:</Translation>,
	missing: <Translation {...groupAddress} id="missing">Missing:</Translation>,
	submissionsReceived: <Translation {...groupAddress} id="submissionsReceived">All submissions have been received.</Translation>,
	allGaveUp: <Translation {...groupAddress} id="allGaveUp">Everyone gave up.</Translation>,
	unequalSolution: <Translation {...groupAddress} id="unequalSolution">The above input is not equal to your submitted solution.</Translation>,
	notEnoughSubmissions: <Translation {...groupAddress} id="notEnoughSubmissions">When practicing together, at least two submissions are needed to complete an exercise. Invite a fellow student.</Translation>,

	// Step exercises.
	solveStepWiseStatus: <Translation {...groupStepAddress} id="solveStepWiseStatus">Solve Step-Wise:</Translation>,
	cancelSolveStepWise: <Translation {...groupStepAddress} id="cancelSolveStepWise">Cancel solving Step-Wise</Translation>,
	allStepWise: <Translation {...groupStepAddress} id="allStepWise">Everyone votes for solving this Step-Wise.</Translation>,
	confirmSolvingStepWise: <Translation {...groupStepAddress} id="confirmSolvingStepWise">Confirm solving Step-Wise</Translation>,
}

// Labels for shared step exercise presentation.
export function getStepTitle(step: number) {
	return <Translation {...sharedStepAddress} id="step">Step {{ step }}</Translation>
}

// Labels for solo exercise examples.
export function useRefreshLabel() {
	return useTextTranslation({ ...soloAddress, id: 'refreshExample', source: 'Refresh example' })
}

export function getTryStepLabel(step: number) {
	return <Translation {...soloStepAddress} id="tryStep">Try out step {{ step }}</Translation>
}

export function useExampleStepLabel() {
	return useTextTranslation({ ...soloStepAddress, id: 'exampleStepLabel', source: 'Example step' })
}
