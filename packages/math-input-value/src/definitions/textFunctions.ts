export const textFunctionNames = ['ln', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'arcsin', 'arccos', 'arctan'] as const
export type TextFunctionName = typeof textFunctionNames[number]
