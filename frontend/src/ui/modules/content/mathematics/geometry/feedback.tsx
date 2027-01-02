import { type FieldGradeReport } from '@step-wise/grading'
import { FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkGeometryEquation({ fieldReport }: { fieldReport: FieldGradeReport }) {
	switch (fieldReport.note?.code) {
		case 'sineRuleFractions': return <FeedbackTranslation id="sineRuleFractions" shared>The sine rule relates two fractions, one on each side of the equation.</FeedbackTranslation>
		case 'cosineRuleSquare': return <FeedbackTranslation id="cosineRuleSquare" shared>The cosine rule contains the square of a side on one side of the equation.</FeedbackTranslation>
		case 'missingTrigFunction': return <FeedbackTranslation id="missingTrigFunction" shared>A trigonometric function (sine, cosine or tangent) is expected here.</FeedbackTranslation>
		case 'missingInverseTrigFunction': return <FeedbackTranslation id="missingInverseTrigFunction" shared>Use an inverse trigonometric function to determine the angle.</FeedbackTranslation>
		case 'wrongTrigFunction': return <FeedbackTranslation id="wrongTrigFunction" shared>Check which trigonometric function applies to the two sides involved.</FeedbackTranslation>
		case 'wrongTrigArgument': return <FeedbackTranslation id="wrongTrigArgument" shared>You used the right trigonometric function, but its argument is incorrect.</FeedbackTranslation>
		case 'wrongTrigRatio': return <FeedbackTranslation id="wrongTrigRatio" shared>Check whether you divided the appropriate sides in the correct order.</FeedbackTranslation>
		case 'missingGivenSide': return <FeedbackTranslation id="missingGivenSide" shared>Check whether you used the given side length in your answer.</FeedbackTranslation>
		case 'expectedTrigFraction': return <FeedbackTranslation id="expectedTrigFraction" shared>We expect a division here. Check how you rearranged the equation.</FeedbackTranslation>
		case 'expectedTrigProduct': return <FeedbackTranslation id="expectedTrigProduct" shared>We expect a multiplication here. Check how you rearranged the equation.</FeedbackTranslation>
		case 'wrongTrigRearrangement': return <FeedbackTranslation id="wrongTrigRearrangement" shared>Check how you rearranged the equation to solve for the unknown side.</FeedbackTranslation>
	}
}

export function checkTriangleRule({ index, optionCorrect }: { index: number, optionCorrect: boolean }) {
	if (index === 0) return optionCorrect
		? <FeedbackTranslation id="sineRuleCorrect" shared>Indeed, the sine rule relates the two sides and their opposite angles.</FeedbackTranslation>
		: <FeedbackTranslation id="sineRuleIncorrect" shared>Check whether two angles and their corresponding sides are involved. The sine rule requires these pairs.</FeedbackTranslation>
	return optionCorrect
		? <FeedbackTranslation id="cosineRuleCorrect" shared>Indeed, all three sides of the triangle are involved.</FeedbackTranslation>
		: <FeedbackTranslation id="cosineRuleIncorrect" shared>The cosine rule relates all three sides. Check whether those sides are involved in this problem.</FeedbackTranslation>
}

export function checkSolutionCount({ index, optionCorrect, solution }: { index: number, optionCorrect: boolean, solution: { numSolutions: number } }) {
	if (index === 0) return <FeedbackTranslation id="noTriangle" shared>The drawing shows a triangle that satisfies the given values.</FeedbackTranslation>
	if (solution.numSolutions === 2) return optionCorrect
		? <FeedbackTranslation id="twoTrianglesCorrect" shared>Indeed, a second triangle with the same given measurements is possible.</FeedbackTranslation>
		: <FeedbackTranslation id="twoTrianglesMissing" shared>Can you rotate the side opposite the given angle to make another triangle with the same measurements?</FeedbackTranslation>
	return optionCorrect
		? <FeedbackTranslation id="oneTriangleCorrect" shared>Indeed, only one triangle satisfies the given measurements.</FeedbackTranslation>
		: <FeedbackTranslation id="oneTriangleIncorrect" shared>Check whether another triangle can satisfy all the given measurements.</FeedbackTranslation>
}

export function checkTrigonometryRule({ optionCorrect }: { optionCorrect: boolean }) {
	return optionCorrect
		? <FeedbackTranslation id="trigRuleCorrect" shared>Indeed, this rule relates the two sides involved.</FeedbackTranslation>
		: <FeedbackTranslation id="trigRuleIncorrect" shared>Identify the opposite, adjacent and hypotenuse sides relative to the given angle, then choose the rule relating the two sides involved.</FeedbackTranslation>
}
