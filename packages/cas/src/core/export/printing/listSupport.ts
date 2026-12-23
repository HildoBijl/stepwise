import { type InterpretationSettings } from '@step-wise/math-input-value'

import { ExpressionNode } from '../../construction/index.ts'
import { isNumberNode, isNamedConstant, isVariable, isSignNode, isFraction, isFunctionNode, isPower } from '../../operations/index.ts'

// Describe whether there should be a plus symbol between two nodes in a sum.
export function requiresPlusBetweenNodes(nextNode: ExpressionNode, previousNode: ExpressionNode): boolean {
	return !isSignNode(nextNode)
}
export function requiresPlusBetweenNodesInTex(nextNode: ExpressionNode, previousNode: ExpressionNode): boolean {
	return requiresPlusBetweenNodes(nextNode, previousNode)
}

// Describe whether there should be a times symbol between two nodes in a product.
export function requiresTimesBetweenFactors(nextNode: ExpressionNode, previousNode: ExpressionNode, settings: InterpretationSettings): boolean {
	if (isNumberNode(nextNode)) return true
	if (isFraction(previousNode) || isFraction(nextNode)) return true
	if (isPower(nextNode)) return requiresTimesBetweenFactors(nextNode.base, previousNode, settings)
	if (isFunctionNode(nextNode)) {
		const preceding = isPower(previousNode) ? previousNode.exponent : previousNode
		return isVariable(preceding) || isNamedConstant(preceding)
	}
	if (isVariable(previousNode) && settings.allowMultiCharacterVariables) return true
	return false
}
export function requiresTimesBetweenFactorsInTex(nextNode: ExpressionNode, previousNode: ExpressionNode, settings: InterpretationSettings): boolean {
	if (isFraction(previousNode) || isFraction(nextNode)) return false
	if (isFunctionNode(nextNode) && !isPower(nextNode)) return false
	return requiresTimesBetweenFactors(nextNode, previousNode, settings)
}
