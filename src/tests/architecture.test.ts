import { describe, expect, it } from 'vitest'

const sourceFiles = Object.entries(
  import.meta.glob<string>('../**/*.{ts,tsx,css}', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
)

const LAYERS_EACH_LAYER_MAY_USE: Record<string, readonly string[]> = {
  domain: ['domain'],
  application: ['domain', 'application'],
  infrastructure: ['domain', 'application', 'infrastructure'],
  ui: ['domain', 'application', 'ui'],
}

const PURE_LAYERS = ['domain', 'application']

const importsOf = (source: string) =>
  [...source.matchAll(/from '([^']+)'/g)].map(([, path]) => path!)

const layerOfImport = (file: string, path: string) =>
  new URL(path, `file:///${file}`).pathname.split('/')[1]!

const productionFilesOf = (layer: string) =>
  sourceFiles.filter(([file]) => file.startsWith(`../${layer}/`))

describe('architecture', () => {
  it.each(Object.entries(LAYERS_EACH_LAYER_MAY_USE))(
    'lets the %s layer import only from %j',
    (layer, allowedLayers) => {
      const files = productionFilesOf(layer)
      const violations = files.flatMap(([file, source]) =>
        importsOf(source)
          .filter((path) => path.startsWith('.'))
          .filter((path) => !allowedLayers.includes(layerOfImport(file, path)))
          .map((path) => `${file} imports ${path}`),
      )
      expect(files).not.toHaveLength(0)
      expect(violations).toEqual([])
    },
  )

  it.each(PURE_LAYERS)('keeps the %s layer free of packages', (layer) => {
    const packages = productionFilesOf(layer).flatMap(([, source]) =>
      importsOf(source).filter((path) => !path.startsWith('.')),
    )
    expect(packages).toEqual([])
  })

  it('explains itself through names, without comments', () => {
    const startsWithComment = /^\s*(\/\/|\/\*|\{\/\*)/m
    const commented = sourceFiles.filter(([, source]) => startsWithComment.test(source))
    expect(commented.map(([file]) => file)).toEqual([])
  })
})
