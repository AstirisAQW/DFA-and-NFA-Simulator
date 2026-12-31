import { layOutEdges, type LaidOutEdge } from '../application/diagramLayout'
import { MIDDLE } from '../application/labelPlacement'
import { positionOf, type MachineDocument } from '../application/machineDocument'
import { EPSILON, isAcceptState, type StateName } from '../domain/automaton'

const PIXELS_PER_CENTIMETER = 68

const LATEX_BY_CHARACTER: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '{': '\\{',
  '}': '\\}',
  $: '\\$',
  '&': '\\&',
  '#': '\\#',
  '%': '\\%',
  _: '\\_',
  '^': '\\textasciicircum{}',
  '~': '\\textasciitilde{}',
  [EPSILON]: '$\\varepsilon$',
  '∅': '$\\emptyset$',
  α: '$\\alpha$',
  β: '$\\beta$',
  γ: '$\\gamma$',
  δ: '$\\delta$',
  λ: '$\\lambda$',
  σ: '$\\sigma$',
  Γ: '$\\Gamma$',
  Σ: '$\\Sigma$',
}

const escapeText = (text: string) =>
  [...text].map((character) => LATEX_BY_CHARACTER[character] ?? character).join('')

function formatStateNameAsMath(name: StateName): string {
  const [, letter, index] = /^([A-Za-z])(\d*)$/.exec(name) ?? []
  if (!letter) return escapeText(name)
  return index ? `$${letter}_{${index}}$` : `$${letter}$`
}

const toCentimeters = (pixels: number) => Number((pixels / PIXELS_PER_CENTIMETER).toFixed(2)) + 0

function curveOf(edge: LaidOutEdge): string {
  if (edge.loopSide !== null) return `[loop ${edge.loopSide}]`
  return edge.bendAngleInDegrees === 0 ? '' : `[bend left=${Math.round(edge.bendAngleInDegrees)}]`
}

function labelPlaceOf({ labelPlace }: LaidOutEdge): string {
  const { shareAlongCurve, shiftOffCurve } = labelPlace
  const options = [
    shareAlongCurve !== MIDDLE && `pos=${shareAlongCurve}`,
    shiftOffCurve.x !== 0 && `xshift=${toCentimeters(shiftOffCurve.x)}cm`,
    shiftOffCurve.y !== 0 && `yshift=${toCentimeters(-shiftOffCurve.y)}cm`,
  ].filter(Boolean)
  return options.length > 0 ? `[${options.join(', ')}]` : ''
}

export function toLatexDocument(machine: MachineDocument): string {
  const { automaton } = machine
  const nodeIdOf = (state: StateName) =>
    /^[A-Za-z0-9]+$/.test(state) ? state : `state-${automaton.states.indexOf(state)}`

  const nodes = automaton.states.map((state) => {
    const { x, y } = positionOf(machine, state)
    const options = [
      'state',
      automaton.startState === state && 'initial',
      isAcceptState(automaton, state) && 'accepting',
    ].filter(Boolean)
    const place = `(${toCentimeters(x)}, ${toCentimeters(-y)})`
    return `  \\node[${options.join(', ')}] (${nodeIdOf(state)}) at ${place} {${formatStateNameAsMath(state)}};`
  })

  const edges = layOutEdges(automaton, (state) => positionOf(machine, state)).map(
    (edge) =>
      `    (${nodeIdOf(edge.from)}) edge${curveOf(edge)} node${labelPlaceOf(edge)} {${escapeText(edge.label)}} (${nodeIdOf(edge.to)})`,
  )

  return [
    '\\documentclass[tikz, border=10pt]{standalone}',
    '\\usepackage[T1]{fontenc}',
    '\\usetikzlibrary{automata, arrows.meta}',
    '',
    '% To use this in another document, load tikz, copy the \\usetikzlibrary line',
    '% into its preamble, and copy the tikzpicture into its body.',
    '% Names in other alphabets need lualatex, and a font that has those letters.',
    '\\begin{document}',
    '\\begin{tikzpicture}[',
    '  ->, >=Stealth, auto, semithick, initial text={},',
    '  every state/.style={minimum size=1cm}',
    ']',
    ...nodes,
    ...(edges.length > 0 ? ['  \\path', `${edges.join('\n')};`] : []),
    '\\end{tikzpicture}',
    '\\end{document}',
    '',
  ].join('\n')
}
