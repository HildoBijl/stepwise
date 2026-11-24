import { type ReactNode, Fragment, useContext, useEffect, useMemo } from 'react'

import { findCatalogUnit, getCatalogUnitStatus } from '../catalog/index.ts'
import { compareSourceMessages, getMessageContentSignature } from '../message/index.ts'

import { withTranslation } from './authoring/withTranslation.tsx'
import { type TranslatableReactNode } from './authoring/variable.ts'
import { messageToReact } from './conversion/messageToReact.tsx'
import { reactToMessage } from './conversion/reactToMessage.ts'
import { I18nContext } from './context/context.ts'
import { useCatalogSnapshot } from './context/hooks.ts'
import { type CatalogUnitAddressInput } from './scoping/types.ts'
import { useCatalogUnitAddress, useTranslationAreaRegistration } from './scoping/hooks.ts'

type TranslationOptions = CatalogUnitAddressInput & {
	allowMissingProvider?: boolean
}

export type TranslationProps = TranslationOptions & {
	children: TranslatableReactNode
}

export type TextTranslationInput = TranslationOptions & {
	source: string
}

// Load and render a translated Catalog unit, falling back to its authored source when necessary.
function useTranslatedNode(sourceNode: TranslatableReactNode, { allowMissingProvider = false, ...addressInput }: TranslationOptions): ReactNode {
	// Get the I18n runtime context. (Use defaults when missing, if allowed.)
	const runtime = useContext(I18nContext)
	if (!runtime && !allowMissingProvider) throw new Error('useI18n must be used within an I18nProvider.')
	const { locale = 'en', sourceLocale, registerSource } = runtime ?? {}
	const activeAddressInput = runtime ? addressInput : undefined

	// Register the Translation to any potential surrounding TranslationArea.
	useTranslationAreaRegistration(activeAddressInput)

	// Load in the catalog's respective unit.
	const address = useCatalogUnitAddress(activeAddressInput)
	const { catalog } = useCatalogSnapshot(runtime, address)
	const unit = catalog && address && findCatalogUnit(catalog, address.group, address.id)

	// Check the source and see if the translation is still valid.
	const source = useMemo(() => reactToMessage(sourceNode), [sourceNode])
	const sourceSignature = getMessageContentSignature(source)
	const targetIsCurrent = unit && getCatalogUnitStatus(unit) === 'current' && compareSourceMessages(unit.source, source) === 'current'

	// Register the authored source for potential updating.
	useEffect(() => {
		if (address) registerSource?.({ source, ...address })
	}, [address, registerSource, sourceSignature])

	// Determine the message that should be rendered, and apply it to the contents.
	const message = locale !== sourceLocale && targetIsCurrent ? unit.target!.message : source
	return messageToReact(message, sourceNode, locale)
}

// Translate a plain-text Catalog unit for use as a string prop or calculated value.
export function useTextTranslation({ source, ...addressInput }: TextTranslationInput): string {
	const translation = useTranslatedNode(source, addressInput)
	if (typeof translation !== 'string') throw new Error('A text translation must resolve to a string.')
	return translation
}

// Translate a React node.
function TranslationBase({ children, ...addressInput }: TranslationProps) {
	return <Fragment>{useTranslatedNode(children, addressInput)}</Fragment>
}

// Keep nested Translations as opaque, required placeholders in their surrounding Translation.
export const Translation = withTranslation(TranslationBase, {
	tag: 'translation',
	translatedProps: [],
	canCopy: false,
	canDelete: false,
})
