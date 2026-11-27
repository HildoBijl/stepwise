import { type Dispatch, type SetStateAction, useCallback, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'

export interface StorageStateOptions<T> {
	readonly parse?: (value: unknown) => T
}

export interface StorageStateConfiguration {
	readonly changeEventName: string
	readonly getStorage: () => Storage | undefined
	readonly read: <T>(key: string, backup?: T) => T | unknown
	readonly write: (key: string, value: unknown) => void
}

type MemoryState<T> = { key: string, value: T | undefined }

function getAccessibleStorage(configuration: StorageStateConfiguration): Storage | undefined {
	try { return configuration.getStorage() } catch { return undefined }
}

function subscribeToStorageKey(configuration: StorageStateConfiguration, key: string, notify: () => void): () => void {
	if (typeof window === 'undefined') return () => undefined
	const handleStorageChange = (event: StorageEvent) => {
		if (event.key === key && event.storageArea === getAccessibleStorage(configuration)) notify()
	}
	const handleLocalChange = (event: Event) => {
		if ((event as CustomEvent<string>).detail === key) notify()
	}
	window.addEventListener('storage', handleStorageChange)
	window.addEventListener(configuration.changeEventName, handleLocalChange)
	return () => {
		window.removeEventListener('storage', handleStorageChange)
		window.removeEventListener(configuration.changeEventName, handleLocalChange)
	}
}

function getStoredValue(configuration: StorageStateConfiguration, key: string): string | null | undefined {
	try { return configuration.getStorage()?.getItem(key) } catch { return undefined }
}

function readStoredState<T>(configuration: StorageStateConfiguration, key: string, initialState: T | undefined, parse: StorageStateOptions<T>['parse']): T | undefined {
	let value: unknown
	try { value = configuration.read(key) } catch { return initialState }
	if (value === undefined) return initialState
	return parse ? parse(value) : value as T
}

function tryWriteStoredState(configuration: StorageStateConfiguration, key: string, value: unknown): boolean {
	try {
		if (!configuration.getStorage()) return false
		configuration.write(key, value)
		return true
	} catch {
		return false
	}
}

export function useStorageState<T>(configuration: StorageStateConfiguration, key: string, initialState?: T, options: StorageStateOptions<T> = {}): [T | undefined, Dispatch<SetStateAction<T | undefined>>] {
	// Set up the sync to the store.
	const subscribe = useCallback((notify: () => void) => subscribeToStorageKey(configuration, key, notify), [configuration, key])
	const getSnapshot = useCallback(() => getStoredValue(configuration, key), [configuration, key])
	const storedValue = useSyncExternalStore(subscribe, getSnapshot, () => null)

	// Keep failed writes local to the mounted hook. The ref also serves consecutive functional updates before React renders.
	const [memoryState, setMemoryState] = useState<MemoryState<T>>()
	const memoryStateRef = useRef<MemoryState<T>>(undefined)
	useLayoutEffect(() => {
		if (!memoryStateRef.current || memoryStateRef.current.key === key) return
		memoryStateRef.current = undefined
		setMemoryState(undefined)
	}, [key])

	// Read/determine the state.
	const state = useMemo(() => {
		if (memoryState?.key === key) return memoryState.value ?? initialState
		return storedValue == null ? initialState : readStoredState(configuration, key, initialState, options.parse)
	}, [configuration, initialState, key, memoryState, options.parse, storedValue])

	// Set up the setter.
	const setState = useCallback<Dispatch<SetStateAction<T | undefined>>>(newState => {
		const memory = memoryStateRef.current
		const resolvedState = typeof newState === 'function'
			? (newState as (previous: T | undefined) => T | undefined)(memory?.key === key ? memory.value ?? initialState : readStoredState(configuration, key, initialState, options.parse))
			: newState
		const written = tryWriteStoredState(configuration, key, resolvedState)
		const nextMemoryState = written && getStoredValue(configuration, key) !== undefined ? undefined : { key, value: resolvedState }
		memoryStateRef.current = nextMemoryState
		setMemoryState(nextMemoryState)
		if (written) window.dispatchEvent(new CustomEvent(configuration.changeEventName, { detail: key }))
	}, [configuration, initialState, key, options.parse])

	// Return the state and setter.
	return [state, setState]
}
