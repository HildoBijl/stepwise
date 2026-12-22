export function unavailableGrading(fields: string | readonly string[]): never {
	const fieldIds = typeof fields === 'string' ? fields : fields.join(', ')
	throw new Error(`Exercise grading has not been migrated for fields: ${fieldIds}.`)
}
