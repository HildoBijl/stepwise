import { Translation } from '@step-wise/i18n'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'

export function TrigonometryRuleInput() {
	return <Translation group={['practice', 'shared', 'problem']} id="ruleInput">
		<MultipleChoiceInput fieldId="rule" choices={[
			<>Use sine (SOH: opposite over hypotenuse).</>,
			<>Use cosine (CAH: adjacent over hypotenuse).</>,
			<>Use tangent (TOA: opposite over adjacent).</>,
		]} />
	</Translation>
}

export function TrigonometryRuleSolution({ rule }: { rule: number }) {
	const group = ['practice', 'shared', 'solution']
	switch (rule) {
		case 0: return <Translation group={group} id="sine">The opposite side and the hypotenuse are involved, so use the sine.</Translation>
		case 1: return <Translation group={group} id="cosine">The adjacent side and the hypotenuse are involved, so use the cosine.</Translation>
		default: return <Translation group={group} id="tangent">The opposite and adjacent sides are involved, so use the tangent.</Translation>
	}
}
