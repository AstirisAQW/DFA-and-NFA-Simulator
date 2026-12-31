import type { AutomatonKind } from '../domain/automaton'

export const symbolHints = (kind: AutomatonKind) =>
  kind === 'NFA'
    ? { placeholder: 'ε', help: 'Separate symbols with commas. Leave blank for ε.' }
    : { placeholder: '0, 1', help: 'Separate symbols with commas.' }
