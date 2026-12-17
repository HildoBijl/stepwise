import { describe, expect, it } from 'vitest'

import { deserializeData } from '@step-wise/serialization'

import surfConextMockData from '../../../../src/modules/authentication/surfConext/mockData.json' with { type: 'json' }

import { createClient } from '../../../support/client.ts'
import { stringifyGraphQLInput } from '../../../support/utils.ts'

const ALEX_ID = 'a0000000-0000-0000-0000-000000000000'
const ALEX_SURFSUB = 'a000000000000000000000000000000000000000'
const ALEX = surfConextMockData.find(surf => surf.sub === ALEX_SURFSUB)!
const BOB_ID = 'b0000000-0000-0000-0000-000000000000'
const BOB_SURFSUB = 'b000000000000000000000000000000000000000'
const BOB = surfConextMockData.find(surf => surf.sub === BOB_SURFSUB)!

const SAMPLE_SKILL = 'enterInteger'

const GROUP_CODE = 'PHYS'

async function seed(db) {
	const alex = await db.User.create({ id: ALEX_ID, name: ALEX.name, email: ALEX.email })
	await alex.createSurfConextProfile({ id: ALEX_SURFSUB })

	const bob = await db.User.create({ id: BOB_ID, name: BOB.name, email: BOB.email })
	await bob.createSurfConextProfile({ id: BOB_SURFSUB })

	const physicsGroup = await db.Group.create({ code: GROUP_CODE })
	await physicsGroup.addMember(alex.id)
	await physicsGroup.addMember(bob.id)
}

function inputAction(ans) {
	return {
		type: "input",
		input: {
			ans: {
				type: "Integer",
				value: ans.toString(),
			}
		}
	}
}

describe('resolve group exercise:', () => {
	it('throws an error when not everyone submitted', async () => {
		const client = await createClient(seed)
		await client.signInWithSurfConext(ALEX_SURFSUB)

		// Activate the group, start an exercise and submit an action.
		await client.graphql({ query: `mutation {activateGroup(code: "${GROUP_CODE}"){code}}` })
		const { data: { startGroupExercise: exercise } } = await client.graphql({ query: `mutation{startGroupExercise(code: "${GROUP_CODE}", skillId: "${SAMPLE_SKILL}") {id skillId active}}` })
		await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(42))}){skillId}}` })
		expect(client.countEvents('GROUP_EXERCISE_STARTED')).toStrictEqual(1)
		expect(client.countEvents('GROUP_ACTION_UPDATED')).toStrictEqual(1)
		expect(client.countEvents('GROUP_EVENT_RESOLVED')).toStrictEqual(0)

		// Resolving the event fails.
		const { data, errors } = await client.graphql({ query: `mutation{resolveGroupEvent(exerciseId: "${exercise.id}", eventIndex: 0){skillId history{actions{userId action}}}}` })
		expect(errors).not.toBeUndefined()
		expect(data).toBe(null)
	})

	it('works when everyone submitted', async () => {
		const client = await createClient(seed)

		// Sign in as Alex, activate the group, start an exercise, make a wrong action and sign out.
		await client.signInWithSurfConext(ALEX_SURFSUB)
		await client.graphql({ query: `mutation {activateGroup(code: "${GROUP_CODE}"){code}}` })
		const { data: { startGroupExercise: exercise } } = await client.graphql({ query: `mutation{startGroupExercise(code: "${GROUP_CODE}", skillId: "${SAMPLE_SKILL}") {id parameters}}` })
		const parameters = deserializeData(exercise.parameters) as any
		await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(parameters.x + 1))}){skillId}}` })
		expect(client.countEvents('GROUP_EXERCISE_STARTED')).toStrictEqual(1)
		expect(client.countEvents('GROUP_ACTION_UPDATED')).toStrictEqual(1)
		await client.signOut()

		// Sign in as Bob, activate the group and make a wrong action.
		await client.signInWithSurfConext(BOB_SURFSUB)
		await client.graphql({ query: `mutation {activateGroup(code: "${GROUP_CODE}"){code}}` })
		await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(parameters.x - 1))}){skillId}}` })
		expect(client.countEvents('GROUP_ACTION_UPDATED')).toStrictEqual(2)

		// Resolve the event.
		const { data: { resolveGroupEvent: resolvedExercise1 }, errors: errors1 } = await client.graphql({ query: `mutation{resolveGroupEvent(exerciseId: "${exercise.id}", eventIndex: 0){skillId eventIndex active history {__typename eventIndex state report}}}` })
		expect(errors1).toBeUndefined()
		expect(resolvedExercise1).toMatchObject({ skillId: SAMPLE_SKILL, active: true })
		expect(resolvedExercise1.eventIndex).toBe(1)
		expect(resolvedExercise1.history.map(event => event.eventIndex)).toStrictEqual([0, 1])
		expect(resolvedExercise1.history.map(event => event.__typename)).toStrictEqual(['GroupEvent', 'GroupEvent'])
		expect(resolvedExercise1.history.map(event => event.state === null)).toStrictEqual([false, true])
		expect(resolvedExercise1.history.map(event => event.report)).toStrictEqual([
			{
				[ALEX_ID]: { ans: { correct: false, issue: { code: parameters.x + 1 < 0 ? 'negativeTooHigh' : 'tooHigh' } } },
				[BOB_ID]: { ans: { correct: false, issue: { code: parameters.x - 1 < 0 ? 'negativeTooLow' : 'tooLow' } } },
			},
			null,
		])
		expect(client.countEvents('GROUP_EVENT_RESOLVED')).toStrictEqual(1)

		// Reject an action submitted for the resolved group event.
		const { data: staleData, errors: staleErrors } = await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(parameters.x + 1))}){skillId}}` })
		expect(staleData).toBe(null)
		expect(staleErrors[0].extensions).toStrictEqual({ code: 'BAD_USER_INPUT' })
		expect(client.countEvents('GROUP_EVENT_RESOLVED')).toStrictEqual(1)

		// Make another wrong action and sign out.
		await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 1, action: ${stringifyGraphQLInput(inputAction(parameters.x + 1))}){skillId}}` })
		expect(client.countEvents('GROUP_ACTION_UPDATED')).toStrictEqual(3)
		await client.signOut()

		// Sign in as Alex and make a correct action.
		await client.signInWithSurfConext(ALEX_SURFSUB)
		await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 1, action: ${stringifyGraphQLInput(inputAction(parameters.x))}){skillId}}` })
		expect(client.countEvents('GROUP_ACTION_UPDATED')).toStrictEqual(4)

		// Resolve the event.
		const { data: { resolveGroupEvent: resolvedExercise2 }, errors: errors2 } = await client.graphql({ query: `mutation{resolveGroupEvent(exerciseId: "${exercise.id}", eventIndex: 1){skillId active}}` })
		expect(errors2).toBeUndefined()
		expect(resolvedExercise2).toStrictEqual({ skillId: SAMPLE_SKILL, active: false })
		expect(client.countEvents('GROUP_EVENT_RESOLVED')).toStrictEqual(2)

		// Reject an action for the completed exercise rather than applying it to a newly started exercise.
		const { data: { startGroupExercise: nextExercise } } = await client.graphql({ query: `mutation{startGroupExercise(code: "${GROUP_CODE}", skillId: "${SAMPLE_SKILL}") {id}}` })
		const { data: staleExerciseData, errors: staleExerciseErrors } = await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 1, action: ${stringifyGraphQLInput(inputAction(parameters.x))}){id}}` })
		expect(staleExerciseData).toBe(null)
		expect(staleExerciseErrors[0].extensions).toStrictEqual({ code: 'BAD_USER_INPUT' })
		const { data: { groupExercise: unchangedExercise } } = await client.graphql({ query: `{groupExercise(id: "${nextExercise.id}"){history {actions {id}}}}` })
		expect(unchangedExercise.history).toStrictEqual([{ actions: [] }])
	})

	it('only resolves a pending event once under concurrent requests', async () => {
		const client = await createClient(seed)

		// Prepare a pending event with an action from both active members.
		await client.signInWithSurfConext(ALEX_SURFSUB)
		await client.graphql({ query: `mutation {activateGroup(code: "${GROUP_CODE}"){code}}` })
		const { data: { startGroupExercise: exercise } } = await client.graphql({ query: `mutation{startGroupExercise(code: "${GROUP_CODE}", skillId: "${SAMPLE_SKILL}") {id parameters}}` })
		const parameters = deserializeData(exercise.parameters) as any
		await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(parameters.x + 1))}){skillId}}` })
		await client.signOut()
		await client.signInWithSurfConext(BOB_SURFSUB)
		await client.graphql({ query: `mutation {activateGroup(code: "${GROUP_CODE}"){code}}` })
		await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(parameters.x - 1))}){skillId}}` })

		const query = { query: `mutation{resolveGroupEvent(exerciseId: "${exercise.id}", eventIndex: 0){id}}` }
		const responses = await Promise.all([client.graphql(query), client.graphql(query)])
		expect(responses.filter(response => response.errors === undefined)).toHaveLength(1)
		const failedResponse = responses.find(response => response.errors !== undefined)
		expect(failedResponse.errors[0].extensions).toStrictEqual({ code: 'BAD_USER_INPUT' })
		expect(client.countEvents('GROUP_ACTION_UPDATED')).toStrictEqual(2)
		expect(client.countEvents('GROUP_EVENT_RESOLVED')).toStrictEqual(1)
	})

	it('serializes action cancellation against event resolution', async () => {
		const client = await createClient(seed)

		await client.signInWithSurfConext(ALEX_SURFSUB)
		await client.graphql({ query: `mutation {activateGroup(code: "${GROUP_CODE}"){code}}` })
		const { data: { startGroupExercise: exercise } } = await client.graphql({ query: `mutation{startGroupExercise(code: "${GROUP_CODE}", skillId: "${SAMPLE_SKILL}") {id parameters}}` })
		const parameters = deserializeData(exercise.parameters) as any
		await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(parameters.x + 1))}){skillId}}` })
		await client.signOut()
		await client.signInWithSurfConext(BOB_SURFSUB)
		await client.graphql({ query: `mutation {activateGroup(code: "${GROUP_CODE}"){code}}` })
		await client.graphql({ query: `mutation{submitGroupAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(parameters.x - 1))}){skillId}}` })

		const responses = await Promise.all([
			client.graphql({ query: `mutation{cancelGroupAction(exerciseId: "${exercise.id}", eventIndex: 0){id}}` }),
			client.graphql({ query: `mutation{resolveGroupEvent(exerciseId: "${exercise.id}", eventIndex: 0){id}}` }),
		])
		expect(responses.filter(response => response.errors === undefined)).toHaveLength(1)
		expect(responses.filter(response => response.errors !== undefined)).toHaveLength(1)
		expect(client.countEvents('GROUP_ACTION_UPDATED') + client.countEvents('GROUP_EVENT_RESOLVED')).toStrictEqual(3)
	})
})
