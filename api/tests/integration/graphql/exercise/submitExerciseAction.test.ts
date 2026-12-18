import { describe, expect, it } from 'vitest'

import { deserializeData } from '@step-wise/serialization'

import surfConextMockData from '../../../../src/modules/authentication/surfConext/mockData.json' with { type: 'json' }

import type { Database } from '../../../../src/database.ts'
import type { ExerciseSampleRecord } from '../../../../src/modules/exercise/models.ts'
import { createClient } from '../../../support/client.ts'
import { stringifyGraphQLInput } from '../../../support/utils.ts'

const ALEX_ID = 'a0000000-0000-0000-0000-000000000000'
const ALEX_SURFSUB = 'a000000000000000000000000000000000000000'
const ALEX = surfConextMockData.find(surf => surf.sub === ALEX_SURFSUB)!

const SAMPLE_SKILL = 'enterInteger'

async function seed(db) {
	const alex = await db.User.create({ id: ALEX_ID, name: ALEX.name, email: ALEX.email })
	await alex.createSurfConextProfile({ id: ALEX_SURFSUB })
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

describe('submitExerciseAction', () => {
	it('gives an error when no user is signed in', async () => {
		const client = await createClient(seed)

		const { data, errors } = await client.graphql({ query: `mutation{submitExerciseAction(exerciseId: "${ALEX_ID}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(42))}) {updatedExercise {id}}}` })
		expect(data).toBe(null)
		expect(errors).not.toBeUndefined()
		expect(client.countEvents('SKILLS_UPDATED')).toStrictEqual(0)
	})

	it('gives an error when no exercise is active', async () => {
		const client = await createClient(seed)
		await client.signInWithSurfConext(ALEX_SURFSUB)

		const { data, errors } = await client.graphql({ query: `mutation{submitExerciseAction(exerciseId: "${ALEX_ID}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(42))}) {updatedExercise {id}}}` })
		expect(data).toBe(null)
		expect(errors).not.toBeUndefined()
		expect(client.countEvents('SKILLS_UPDATED')).toStrictEqual(0)
	})

	it('rejects actions for a stale active exercise', async () => {
		let database: Database | undefined
		let staleExercise: ExerciseSampleRecord | undefined
		const client = await createClient(async db => {
			database = db
			await seed(db)
			const skill = await db.UserSkill.create({ userId: ALEX_ID, skillId: SAMPLE_SKILL })
			staleExercise = await db.ExerciseSample.create({ userSkillId: skill.id, exerciseId: 'enterInteger', exerciseVersion: 999, parameters: {}, active: true })
		})
		await client.signInWithSurfConext(ALEX_SURFSUB)
		if (!database || !staleExercise) throw new Error('Failed to seed a stale exercise.')

		const { data, errors } = await client.graphql({ query: `mutation{submitExerciseAction(exerciseId: "${staleExercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(42))}) {updatedExercise {id}}}` })
		expect(data).toBe(null)
		expect(errors[0].extensions).toStrictEqual({ code: 'BAD_USER_INPUT' })
		expect(await database.ExerciseEvent.count({ where: { exerciseSampleId: staleExercise.id } })).toBe(0)
		expect(client.countEvents('SKILLS_UPDATED')).toBe(0)
	})

	it('remembers a wrong submission', async () => {
		const client = await createClient(seed)
		await client.signInWithSurfConext(ALEX_SURFSUB)

		// Start an exercise.
		const { data: { startExercise: exercise }, errors: startExerciseErrors } = await client.graphql({ query: `mutation{startExercise(skillId: "${SAMPLE_SKILL}") {id exerciseId parameters active}}` })
		expect(startExerciseErrors).toBeUndefined()
		const parameters = deserializeData(exercise.parameters) as any
		expect(client.countEvents('SKILLS_UPDATED')).toStrictEqual(0)

		// Submit a wrong solution.
		const action = inputAction(parameters.x + 1)
		const { data: { submitExerciseAction: { updatedExercise } }, errors } = await client.graphql({ query: `mutation{submitExerciseAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(action)}) {updatedExercise {id exerciseId parameters eventIndex active history {eventIndex action state report}}}}` })
		expect(errors).toBeUndefined()
		expect(updatedExercise).toMatchObject(exercise)
		expect(updatedExercise.history).toHaveLength(1)
		expect(updatedExercise.eventIndex).toBe(1)
		expect(updatedExercise.history[0].eventIndex).toBe(0)
		expect(updatedExercise.history[0].state).toEqual({ attempted: true })
		expect(updatedExercise.history[0].action).toEqual(action)
		const code = parameters.x + 1 < 0 ? 'negativeTooHigh' : 'tooHigh'
		expect(updatedExercise.history[0].report).toEqual({ ans: { correct: false, issue: { code } } })
		expect(client.countEvents('SKILLS_UPDATED')).toStrictEqual(1)

		// Reject an action submitted for the previous exercise state.
		const staleAction = inputAction(parameters.x + 3)
		const { data: staleData, errors: staleErrors } = await client.graphql({ query: `mutation{submitExerciseAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(staleAction)}) {updatedExercise {id}}}` })
		expect(staleData).toBe(null)
		expect(staleErrors[0].extensions).toStrictEqual({ code: 'BAD_USER_INPUT' })
		expect(client.countEvents('SKILLS_UPDATED')).toStrictEqual(1)

		// Submit another wrong solution.
		const secondAction = inputAction(parameters.x + 2)
		const { data: { submitExerciseAction: { updatedExercise: reupdatedExercise } }, errors: secondActionErrors } = await client.graphql({ query: `mutation{submitExerciseAction(exerciseId: "${exercise.id}", eventIndex: 1, action: ${stringifyGraphQLInput(secondAction)}) {updatedExercise {eventIndex history {eventIndex action state}}}}` })
		expect(secondActionErrors).toBeUndefined()
		expect(reupdatedExercise.history).toHaveLength(2)
		expect(reupdatedExercise.eventIndex).toBe(2)
		expect(reupdatedExercise.history.map(event => event.eventIndex)).toStrictEqual([0, 1])
		expect(client.countEvents('SKILLS_UPDATED')).toStrictEqual(2)
	})

	it('stores individual option verdicts for recognizeProcessTypes', async () => {
		const client = await createClient(seed)
		await client.signInWithSurfConext(ALEX_SURFSUB)
		const { data: { startExercise: exercise }, errors: startErrors } = await client.graphql({ query: 'mutation{startExercise(skillId: "recognizeProcessTypes") {id parameters}}' })
		expect(startErrors).toBeUndefined()
		const { type, mapping } = deserializeData(exercise.parameters) as { type: number, mapping: number[] }
		const wrong = mapping.find(index => index !== type)!
		const action = (value: number) => ({ type: 'input', input: { ans: { type: 'MultipleChoice', value } } })
		const { data: { submitExerciseAction: { updatedExercise } }, errors } = await client.graphql({ query: `mutation{submitExerciseAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(action(wrong))}) {updatedExercise {active history {report}}}}` })
		expect(errors).toBeUndefined()
		expect(updatedExercise.active).toBe(true)
		expect(updatedExercise.history[0].report).toEqual({ ans: { correct: false, subfields: { [wrong]: { correct: false } } } })

		const { data: { submitExerciseAction: { updatedExercise: solvedExercise } }, errors: solvedErrors } = await client.graphql({ query: `mutation{submitExerciseAction(exerciseId: "${exercise.id}", eventIndex: 1, action: ${stringifyGraphQLInput(action(type))}) {updatedExercise {active history {report}}}}` })
		expect(solvedErrors).toBeUndefined()
		expect(solvedExercise.active).toBe(false)
		expect(solvedExercise.history[1].report).toEqual({ ans: { correct: true, subfields: { [type]: { correct: true } } } })
	})

	it('processes a correct solution so a new exercise can be started', async () => {
		const client = await createClient(seed)
		await client.signInWithSurfConext(ALEX_SURFSUB)

		// Start an exercise.
		const { data: { startExercise: exercise }, errors: startExerciseErrors } = await client.graphql({ query: `mutation{startExercise(skillId: "${SAMPLE_SKILL}") {id exerciseId parameters active}}` })
		expect(startExerciseErrors).toBeUndefined()
		const parameters = deserializeData(exercise.parameters) as any
		expect(client.countEvents('SKILLS_UPDATED')).toStrictEqual(0)

		// Submit a right solution.
		const action = inputAction(parameters.x)
		const { data: { submitExerciseAction: { updatedExercise } }, errors } = await client.graphql({ query: `mutation{submitExerciseAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(action)}) {updatedExercise {id exerciseId parameters active state history {action state}}}}` })
		expect(errors).toBeUndefined()
		expect(updatedExercise.active).toBe(false)
		expect(updatedExercise.state).toMatchObject({ done: true })
		expect(client.countEvents('SKILLS_UPDATED')).toStrictEqual(1)

		// Check that the completed exercise remains the latest exercise.
		const { data: { skill: skillAfterSolving }, errors: skillAfterSolvingErrors } = await client.graphql({ query: `{skill(skillId: "${SAMPLE_SKILL}") {id skillId exerciseData {latestExercise {id exerciseId parameters active}}}}` })
		expect(skillAfterSolvingErrors).toBeUndefined()
		expect(skillAfterSolving.exerciseData.latestExercise).toMatchObject({ id: updatedExercise.id, active: false })

		// Start a new exercise and check that we can start it.
		const { data: { startExercise: secondExercise }, errors: secondExerciseErrors } = await client.graphql({ query: `mutation{startExercise(skillId: "${SAMPLE_SKILL}") {id exerciseId parameters active}}` })
		expect(secondExerciseErrors).toBeUndefined()
		expect(secondExercise).toMatchObject({ active: true })
		expect(client.countEvents('SKILLS_UPDATED')).toStrictEqual(1)

		// Check that the new exercise is now the latest exercise.
		const { data: { skill: skillAfterRestart }, errors: skillAfterRestartErrors } = await client.graphql({ query: `{skill(skillId: "${SAMPLE_SKILL}") {id skillId exerciseData {latestExercise {id exerciseId parameters active} exercises {id}}}}` })
		expect(skillAfterRestartErrors).toBeUndefined()
		expect(skillAfterRestart.exerciseData.latestExercise).toMatchObject(secondExercise)
		expect(skillAfterRestart.exerciseData.exercises).toHaveLength(2)

		// Reject an action for the completed exercise rather than applying it to the new active exercise.
		const { data: staleExerciseData, errors: staleExerciseErrors } = await client.graphql({ query: `mutation{submitExerciseAction(exerciseId: "${exercise.id}", eventIndex: 1, action: ${stringifyGraphQLInput(action)}) {updatedExercise {id}}}` })
		expect(staleExerciseData).toBe(null)
		expect(staleExerciseErrors[0].extensions).toStrictEqual({ code: 'BAD_USER_INPUT' })
		const { data: { skill: unchangedSkill } } = await client.graphql({ query: `{skill(skillId: "${SAMPLE_SKILL}") {exerciseData {latestExercise {id history {id}}}}}` })
		expect(unchangedSkill.exerciseData.latestExercise).toStrictEqual({ id: secondExercise.id, history: [] })
	})

	it('only processes an exercise-completing action once under concurrent requests', async () => {
		const client = await createClient(seed)
		await client.signInWithSurfConext(ALEX_SURFSUB)

		const { data: { startExercise: exercise } } = await client.graphql({ query: `mutation{startExercise(skillId: "${SAMPLE_SKILL}") {id parameters}}` })
		const parameters = deserializeData(exercise.parameters) as any
		const query = { query: `mutation{submitExerciseAction(exerciseId: "${exercise.id}", eventIndex: 0, action: ${stringifyGraphQLInput(inputAction(parameters.x))}) {updatedExercise {id}}}` }
		const responses = await Promise.all([client.graphql(query), client.graphql(query)])

		expect(responses.filter(response => response.errors === undefined)).toHaveLength(1)
		expect(responses.filter(response => response.errors !== undefined)).toHaveLength(1)
		expect(client.countEvents('SKILLS_UPDATED')).toStrictEqual(1)

		const { data: { skill }, errors } = await client.graphql({ query: `{skill(skillId: "${SAMPLE_SKILL}") {exerciseData {exercises {active history {action}}}}}` })
		expect(errors).toBeUndefined()
		expect(skill.exerciseData.exercises).toHaveLength(1)
		expect(skill.exerciseData.exercises[0]).toMatchObject({ active: false })
		expect(skill.exerciseData.exercises[0].history).toHaveLength(1)
	})
})
