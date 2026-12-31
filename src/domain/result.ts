export type Result<Value> = { ok: true; value: Value } | { ok: false; reason: string }

export const success = <Value>(value: Value): Result<Value> => ({ ok: true, value })

export const failure = (reason: string): Result<never> => ({ ok: false, reason })
