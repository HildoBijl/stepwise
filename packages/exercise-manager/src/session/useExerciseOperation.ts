import { useCallback, useLayoutEffect, useRef, useState } from 'react'

import type { ExerciseOperation, ExerciseOperationError } from '../exerciseView/index.ts'

// The hook that manages the current exercise operation, and any errors that occur during operations.
export function useExerciseOperation() {
	// Set up memory for the current operation, and state for the pending operation and any errors that occur during operations.
	const pending = useRef<AbortController | undefined>(undefined)
	const mounted = useRef(false)
	const [pendingOperation, setPendingOperation] = useState<ExerciseOperation>()
	const [operationError, setOperationError] = useState<ExerciseOperationError>()

	// Track whether the component is mounted, and if not, cancel any pending operation.
	useLayoutEffect(() => {
		mounted.current = true
		return () => {
			mounted.current = false
			const request = pending.current
			pending.current = undefined
			request?.abort()
		}
	}, [])

	// The function that runs any exercise operation. It handles the pending operation and any errors that occur during the operation.
	const run = useCallback(async (operation: ExerciseOperation, task: (signal: AbortSignal) => void | PromiseLike<void>) => {
		// Don't run the operation if the component is unmounted or if another operation is already pending.
		if (!mounted.current || pending.current) return false

		// Start the process of running the operation.
		const request = new AbortController()
		pending.current = request
		setPendingOperation(operation)
		setOperationError(undefined)

		// Run the operation, and handle any errors that occur during the operation.
		try {
			await Promise.resolve() // Give effect cleanup a chance to cancel automatic starts before invoking an adapter.
			request.signal.throwIfAborted()
			await task(request.signal)
			return !request.signal.aborted
		} catch (error) {
			// On an error, set the error, but only when the operation wasn't aborted.
			if (!request.signal.aborted) setOperationError({ operation, error: error instanceof Error ? error : new Error(String(error)) })
			return false
		} finally {
			// Clear the pending operation, but only if the operation that just finished is still the one that was pending.
			if (pending.current === request) {
				pending.current = undefined
				setPendingOperation(undefined)
			}
		}
	}, [])

	// Return the operation runner, the pending operation, and any errors that occur during operations.
	return { run, pendingOperation, operationError }
}
