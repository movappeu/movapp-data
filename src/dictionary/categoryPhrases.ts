import { isDeepStrictEqual } from 'node:util'
import type { Category, PhraseById } from '../definitions.js'
import { Language } from '../locales.js'

// Airtable links two distinct records for ręka to U lekarza. Other language
// pairs can translate them differently. Keep both records for other sections.
export function categoryPhrases(
    language: Language,
    category: Category,
    phrases: PhraseById
): string[] {
    const ids = category.phrases.filter(id => phrases[id] !== undefined)
    if (language !== Language.Pl || category.id !== 'recyhAgynSzxiasGt') {
        return ids
    }

    const first = 'recuMjJbYJxw3MkLD'
    const second = 'rec7FZ7X9wjPBFNLm'
    if (!ids.includes(first) || !ids.includes(second)) return ids

    // Stop suppressing the second record if the source translations diverge.
    const expected = { ...phrases[first], id: second }
    return isDeepStrictEqual(expected, phrases[second])
        ? ids.filter(id => id !== second)
        : ids
}
