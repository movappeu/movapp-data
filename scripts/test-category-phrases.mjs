import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { categoryPhrases } from '../dist/dictionary/categoryPhrases.js'

const { categories, phrases } = JSON.parse(
    readFileSync(new URL('../data/uk-pl-dictionary.json', import.meta.url))
)
const doctor = categories.find(category => category.name.main === 'U lekarza')
const first = 'recuMjJbYJxw3MkLD'
const second = 'rec7FZ7X9wjPBFNLm'
assert.ok(doctor.phrases.includes(first))
assert.ok(!doctor.phrases.includes(second))
assert.ok(categories.some(category => category.phrases.includes(second)))

const input = { ...doctor, phrases: [...doctor.phrases, second] }
assert.deepEqual(categoryPhrases('pl', input, phrases), doctor.phrases)
assert.deepEqual(categoryPhrases('cs', input, phrases), input.phrases)
assert.deepEqual(
    categoryPhrases('pl', { ...input, id: 'other' }, phrases),
    input.phrases
)
assert.deepEqual(
    categoryPhrases('pl', { ...doctor, phrases: [second, 'missing'] }, phrases),
    [second]
)

phrases[second].main.translation = 'other'
assert.deepEqual(categoryPhrases('pl', input, phrases), input.phrases)
