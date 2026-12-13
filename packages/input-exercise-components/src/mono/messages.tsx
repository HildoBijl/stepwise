import { Translation } from '@step-wise/i18n'

const address = { folder: ['packages'], catalog: 'inputExerciseComponents', allowMissingProvider: true } as const
const sharedAddress = { ...address, group: ['shared'] } as const
const groupAddress = { ...address, group: ['attemptMode', 'group'] } as const
const monoAddress = { ...address, group: ['exerciseType', 'mono'] } as const

export const messages = {
	check: <Translation {...sharedAddress} id="check">Check answer</Translation>,
	submitting: <Translation {...sharedAddress} id="submitting">Submitting…</Translation>,
	giveUp: <Translation {...monoAddress} id="giveUp">Give up</Translation>,
	cancelAction: <Translation {...groupAddress} id="cancelAction">Cancel action</Translation>,
	resolveEvent: <Translation {...groupAddress} id="resolveEvent">Check group submissions</Translation>,
	next: <Translation {...sharedAddress} id="next">Next exercise</Translation>,
	starting: <Translation {...sharedAddress} id="starting">Starting…</Translation>,
	showSolution: <Translation {...sharedAddress} id="showSolution">Show solution</Translation>,
	hideSolution: <Translation {...sharedAddress} id="hideSolution">Hide solution</Translation>,
	insertSolution: <Translation {...sharedAddress} id="insertSolution">Insert solution</Translation>,
	loadingSolution: <Translation {...sharedAddress} id="loadingSolution">Loading solution…</Translation>,
	solutionError: <Translation {...sharedAddress} id="solutionError">The solution could not be loaded.</Translation>,
	insertError: <Translation {...sharedAddress} id="insertError">The solution could not be inserted.</Translation>,
	operationError: <Translation {...sharedAddress} id="operationError">The exercise action failed. Try again.</Translation>,
	solved: <Translation {...sharedAddress} id="solved">Correct!</Translation>,
	incorrect: <Translation {...sharedAddress} id="incorrect">Incorrect answer.</Translation>,
}
