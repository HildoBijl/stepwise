import type { MathNotation } from '@step-wise/mathematics-inputs'

import type { Language } from './settings.ts'

export const notationByLanguage = {
	en: {},
	nl: {
		textFunctions: {
			sin: { aliases: ['sinus'] },
			cos: { aliases: ['cosinus'] },
			tan: { aliases: ['tangens'] },
			arcsin: { aliases: ['arcsinus'] },
			arccos: { aliases: ['arccosinus'] },
			arctan: { aliases: ['arctangens'] },
		},
		constructs: { Root: ['wortel'], SquareRoot: ['vierkantswortel'], Logarithm: ['logaritme'], dot: ['punt'], hat: ['hoed'] },
	},
	de: {
		textFunctions: {
			sin: { aliases: ['sinus'] },
			cos: { aliases: ['cosinus', 'kosinus'] },
			tan: { aliases: ['tangens'] },
			arcsin: { aliases: ['arkussinus'] },
			arccos: { aliases: ['arkuskosinus', 'arkuscosinus'] },
			arctan: { aliases: ['arkustangens'] },
		},
		constructs: { Root: ['wurzel'], SquareRoot: ['quadratwurzel'], Logarithm: ['logarithmus'], dot: ['punkt'], hat: ['hut'] },
	},
} satisfies Record<Language, MathNotation>
