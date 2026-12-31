import type { StateName } from '../domain/automaton'

const LONGEST_VISIBLE_NAME = 8

const shorten = (name: StateName) =>
  name.length > LONGEST_VISIBLE_NAME ? `${name.slice(0, LONGEST_VISIBLE_NAME - 1)}…` : name

const fontSizeFor = (text: string) => (text.length <= 3 ? 20 : text.length <= 5 ? 17 : 13)

export function fitStateLabel(name: StateName) {
  const text = shorten(name)
  return { text, fontSize: fontSizeFor(text) }
}
