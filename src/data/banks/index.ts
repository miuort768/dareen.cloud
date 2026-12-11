import type { LanguageBanks, QuizLanguageId } from './_bank-types'
import { arabicPlacement } from './arabic-placement'
import { arabicLevel1 } from './arabic-level1'
import { arabicLevel2 } from './arabic-level2'
import { arabicLevel3 } from './arabic-level3'
import { englishPlacement } from './english-placement'
import { englishLevel1 } from './english-level1'
import { englishLevel2 } from './english-level2'
import { englishLevel3 } from './english-level3'
import { frenchPlacement } from './french-placement'
import { frenchLevel1 } from './french-level1'
import { frenchLevel2 } from './french-level2'
import { frenchLevel3 } from './french-level3'
import { spanishPlacement } from './spanish-placement'
import { spanishLevel1 } from './spanish-level1'
import { spanishLevel2 } from './spanish-level2'
import { spanishLevel3 } from './spanish-level3'

/**
 * banksByLanguage aggregates the authored banks per language.
 * All four languages have placement + levels 1-3 authored.
 */
export const banksByLanguage: Partial<Record<QuizLanguageId, LanguageBanks>> = {
  arabic: {
    placement: arabicPlacement,
    levels: [arabicLevel1, arabicLevel2, arabicLevel3],
  },
  english: {
    placement: englishPlacement,
    levels: [englishLevel1, englishLevel2, englishLevel3],
  },
  french: {
    placement: frenchPlacement,
    levels: [frenchLevel1, frenchLevel2, frenchLevel3],
  },
  spanish: {
    placement: spanishPlacement,
    levels: [spanishLevel1, spanishLevel2, spanishLevel3],
  },
}

export type { LanguageBanks, QuizLanguageId }
