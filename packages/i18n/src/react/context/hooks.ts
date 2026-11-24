import { useCallback, useContext, useEffect, useSyncExternalStore } from 'react'

import { type CatalogAddress, type CatalogFolderPath } from '../../catalog/index.ts'

import { type CatalogSnapshot } from './catalogStore.ts'
import { I18nContext, type I18nRuntime } from './context.ts'

const unloadedCatalog: CatalogSnapshot = { loading: false }

export type UseCatalogResult = CatalogSnapshot

// Get the full I18nProvider context.
export function useI18n(): I18nRuntime {
	const runtime = useContext(I18nContext)
	if (!runtime) throw new Error('useI18n must be used within an I18nProvider.')
	return runtime
}

// Load in a Catalog file.
export function useCatalog(folder: CatalogFolderPath, catalogName: string): UseCatalogResult {
	return useCatalogSnapshot(useI18n(), { folder, catalog: catalogName })
}

// Load in a Catalog file, given its full address.
export function useCatalogSnapshot(runtime: I18nRuntime | undefined, address: CatalogAddress | undefined): UseCatalogResult {
	// Check which exact Catalog file is being requested.
	const catalogStore = runtime?.catalogStore
	const locale = runtime?.locale
	const path = address && [...address.folder, address.catalog].join('/')

	// Subscribe to updates for this specific Catalog file.
	const subscribe = useCallback((listener: () => void) => {
		if (!catalogStore || locale === undefined || path === undefined) return () => {}
		return catalogStore.subscribe(locale, path, listener)
	}, [catalogStore, locale, path])
	const getSnapshot = useCallback(() => {
		if (!catalogStore || locale === undefined || path === undefined) return unloadedCatalog
		return catalogStore.getSnapshot(locale, path)
	}, [catalogStore, locale, path])
	const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

	// If the file does not exist yet, start loading it through an effect.
	useEffect(() => {
		if (!catalogStore || locale === undefined || path === undefined) return
		if (snapshot.catalog || snapshot.loading || snapshot.error) return
		void catalogStore.loadCatalog(locale, path).catch(() => {}) // The catalog store exposes the error through its snapshot.
	}, [catalogStore, locale, path, snapshot])

	// Return the Catalog file with the respective loading status.
	return snapshot
}
