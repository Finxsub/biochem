import {lessons} from './content.js'
import {genetics} from './genetics.js'
import {foundations} from './foundations.js'
import {clinical} from './clinical.js'
import {integration} from './integration.js'

// Keep the four original lab entries at the front, including the home lesson.
export const featured = ['tca','transcription','replication','translation']
const topics = [...lessons, ...genetics, ...foundations, ...integration, ...clinical]
const byId = new Map(topics.map(l => [l.id, l]))
export const find = id => byId.get(id)
export const library = [...featured.map(find), ...topics.filter(l => !featured.includes(l.id))]
export const totalSteps = library.reduce((sum, l) => sum + l.steps.length, 0)

const greek = {α:'alpha', β:'beta', γ:'gamma', δ:'delta'}
const normalize = text => text.normalize('NFKD').toLowerCase()
  .replace(/[αβγδ]/g, s => greek[s]).replace(/\p{M}/gu, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

const index = library.map(lesson => {
  const {title, summary, clinical, table, steps, source, category} = lesson
  const full = [title, summary, clinical, category, source.section, ...table.flat(),
    ...steps.flatMap(s => Object.values(s))].join(' ')
  return {lesson, title:normalize(title), text:normalize(full)}
})

export function search(query) {
  const phrase = normalize(query)
  if (!phrase) return library
  const terms = phrase.split(' ')
  const rank = ({title}) => title === phrase ? 0 : title.startsWith(phrase) ? 1 : title.includes(phrase) ? 2 : 3
  return index.filter(({text}) => terms.every(term => text.includes(term)))
    .sort((a,b) => rank(a) - rank(b)).map(row => row.lesson)
}

// Primary citation determines the chapter filter. Secondary sources stay searchable.
export const chapterOf = lesson => Number(lesson.source.section.match(/^Ch\. (\d+)/)[1])
export const chapters = [
  'Amino acids', 'Protein structure', 'Globular proteins', 'Fibrous proteins', 'Enzymes',
  'Bioenergetics', 'Carbohydrates', 'Glycolysis', 'TCA cycle', 'Gluconeogenesis',
  'Glycogen', 'Simple sugars', 'Pentose phosphate pathway', 'Glycoconjugates',
  'Dietary lipids', 'Fatty acids and triacylglycerols', 'Complex lipids', 'Cholesterol and steroids',
  'Nitrogen disposal', 'Amino acid metabolism', 'Amino acid derivatives', 'Nucleotides',
  'Insulin and glucagon', 'Fed and fasting states', 'Diabetes', 'Obesity', 'Nutrition',
  'Vitamins', 'DNA structure and repair', 'RNA processing', 'Protein synthesis',
  'Gene regulation', 'Biotechnology and disease'
]
