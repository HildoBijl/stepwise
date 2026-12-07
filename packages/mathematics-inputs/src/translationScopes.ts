const catalog = { folder: ['packages', 'inputs'], catalog: 'mathematics', allowMissingProvider: true } as const

export const expressionMessages = { ...catalog, group: ['expression'] } as const
export const equationMessages = { ...catalog, group: ['equation'] } as const
