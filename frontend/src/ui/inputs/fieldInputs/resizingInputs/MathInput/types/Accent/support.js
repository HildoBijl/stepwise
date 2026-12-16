import { isLetter } from '@step-wise/js-utils'

import { greekAlphabet } from '../../greekAlphabet'

export function isAcceptableChar(key) {
	return isLetter(key) || greekAlphabet[key] !== undefined
}

export function filterAcceptableChar(str) {
	return str.split('').filter(isAcceptableChar).join('')
}
