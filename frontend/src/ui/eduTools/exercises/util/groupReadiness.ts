import type { GroupExerciseHistory } from '@step-wise/exercise-definition'

export function canResolveGroupEvent(group: { members: readonly { userId: string, active: boolean }[] }, history: GroupExerciseHistory): boolean {
	const activeMembers = group.members.filter(member => member.active)
	if (activeMembers.length < 2) return false
	const pending = history.find(event => !('state' in event))
	return pending !== undefined && activeMembers.every(member => pending.actions.some(action => action.userId === member.userId))
}
