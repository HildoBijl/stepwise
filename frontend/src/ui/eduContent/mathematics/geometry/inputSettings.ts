export const rootFeatures = { trigonometry: false, logarithms: false, pi: false, euler: false, subscripts: false }
export const trigonometryFeatures = { logarithms: false, pi: false, euler: false, subscripts: false }
export const trigonometryVariableFeatures = { ...trigonometryFeatures, greek: true }
export const degreeSettings = { angleUnit: 'degrees' } as const
