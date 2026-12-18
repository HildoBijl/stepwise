import { sample } from '@step-wise/js-utils'
import { Translation } from '@step-wise/i18n'

const address = { folder: ['packages'], catalog: 'inputComponents', allowMissingProvider: true } as const

// Define messages for correct feedback.
const correctAddress = { ...address, group: ['feedback', 'correct'] } as const
const correctMessages = [
	<Translation {...correctAddress} id="0">That is correct!</Translation>,
	<Translation {...correctAddress} id="1">Nicely done.</Translation>,
	<Translation {...correctAddress} id="2">Amazing, you did it!</Translation>,
	<Translation {...correctAddress} id="3">That is the correct solution.</Translation>,
	<Translation {...correctAddress} id="4">All in order.</Translation>,
	<Translation {...correctAddress} id="5">Wonderful! Keep it up.</Translation>,
	<Translation {...correctAddress} id="6">Well on your way.</Translation>,
	<Translation {...correctAddress} id="7">Correct! Very well done.</Translation>,
	<Translation {...correctAddress} id="8">You solved it!</Translation>,
	<Translation {...correctAddress} id="9">Splendid!</Translation>,
	<Translation {...correctAddress} id="10">All perfect.</Translation>,
	<Translation {...correctAddress} id="11">Looking good.</Translation>,
	<Translation {...correctAddress} id="12">Awesome! All correct.</Translation>,
	<Translation {...correctAddress} id="13">Yes, that's it.</Translation>,
	<Translation {...correctAddress} id="14">That is the right answer.</Translation>,
	<Translation {...correctAddress} id="15">That is completely correct.</Translation>,
]

// Define messages for standard incorrect feedback.
const incorrectAddress = { ...address, group: ['feedback', 'incorrect'] } as const
const incorrectMessages = [
	<Translation {...incorrectAddress} id="0">That is not the right solution.</Translation>,
	<Translation {...incorrectAddress} id="1">Sadly, that doesn't add up.</Translation>,
	<Translation {...incorrectAddress} id="2">That is not correct.</Translation>,
	<Translation {...incorrectAddress} id="3">Try again?</Translation>,
	<Translation {...incorrectAddress} id="4">This one's off.</Translation>,
	<Translation {...incorrectAddress} id="5">Unfortunately it's wrong.</Translation>,
	<Translation {...incorrectAddress} id="6">No, not the right solution.</Translation>,
	<Translation {...incorrectAddress} id="7">Well ... not exactly.</Translation>,
	<Translation {...incorrectAddress} id="8">Sorry, that's wrong.</Translation>,
	<Translation {...incorrectAddress} id="9">No, that's not it.</Translation>,
	<Translation {...incorrectAddress} id="10">Oops, that's a wrong answer.</Translation>,
]

// Get a random feedback message.
export function getCorrectnessFeedback(correct: boolean) {
	return sample(correct ? correctMessages : incorrectMessages)
}
