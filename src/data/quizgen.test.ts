import { describe, expect, it } from 'vitest'
import { getQuizData, type LanguageQuiz } from './languageQuizzes'

const LANG_IDS = ['arabic', 'english', 'french', 'spanish'] as const

const allSets = (quiz: LanguageQuiz) => [quiz.placement, ...quiz.levels]

describe('quiz bank wiring', () => {
  it('serves the full authored arabic bank across placement and levels 1-3', () => {
    const arabic = getQuizData('arabic')
    expect(arabic.levels).toHaveLength(3)

    expect(arabic.placement.questions.length).toBeGreaterThanOrEqual(25)
    expect(arabic.levels[0].questions.length).toBeGreaterThan(500)
    expect(arabic.levels[1].questions.length).toBeGreaterThan(300)
    expect(arabic.levels[2].questions.length).toBeGreaterThanOrEqual(80)
  })

  it('serves authored placements and levels 1-3 for english, french, and spanish', () => {
    for (const id of ['english', 'french', 'spanish'] as const) {
      const data = getQuizData(id)
      expect(data.placement.questions.length).toBeGreaterThanOrEqual(25)
      expect(data.levels).toHaveLength(3)
      for (const level of data.levels) {
        expect(level.questions.length).toBeGreaterThanOrEqual(40)
      }
    }
  })

  it('returns cached references so repeated calls are stable', () => {
    expect(getQuizData('arabic')).toBe(getQuizData('arabic'))
  })

  it('generates well-formed 4-option questions everywhere', () => {
    for (const id of LANG_IDS) {
      for (const set of allSets(getQuizData(id))) {
        expect(set.questions.length).toBeGreaterThan(0)
        for (const q of set.questions) {
          expect(q.options).toHaveLength(4)
          expect(q.correctIndex).toBeGreaterThanOrEqual(0)
          expect(q.correctIndex).toBeLessThan(4)
          expect(q.options[q.correctIndex]).toBeTruthy()
        }
      }
    }
  })

  it('keeps question ids and prompts unique across each language', () => {
    for (const id of LANG_IDS) {
      const questions = allSets(getQuizData(id)).flatMap((s) => s.questions)
      const ids = questions.map((q) => q.id)
      const prompts = questions.map((q) => q.prompt)
      expect(new Set(ids).size, `duplicate ids in ${id}`).toBe(ids.length)
      expect(new Set(prompts).size, `duplicate prompts in ${id}`).toBe(prompts.length)
    }
  })
})
