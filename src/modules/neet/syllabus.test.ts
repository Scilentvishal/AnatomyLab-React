import { describe, expect, it } from 'vitest'
import {
  neetUnits,
  neetChapters,
  officialChapters,
  removedChapters,
  neetQuestions,
  scoreNeetAttempt,
  validateNeetIntegrity,
} from './syllabus'

describe('NEET-UG official syllabus manifest and scoring', () => {
  it('contains all 10 official units and 32 official chapters plus 6 removed NCERT chapters', () => {
    expect(neetUnits).toHaveLength(10)
    expect(neetUnits.filter(u => u.classLevel === 11)).toHaveLength(5)
    expect(neetUnits.filter(u => u.classLevel === 12)).toHaveLength(5)
    expect(officialChapters).toHaveLength(32)
    expect(removedChapters).toHaveLength(6)
    expect(new Set(neetChapters.map(c => c.id)).size).toBe(neetChapters.length)
  })

  it('links only to valid existing 3D lab topics and atlas parts', () => {
    const { missingTopics, missingAtlas } = validateNeetIntegrity()
    expect(missingTopics).toEqual([])
    expect(missingAtlas).toEqual([])
  })

  it('has valid verified NEET questions across all 4 formats', () => {
    const chapterIds = new Set(officialChapters.map(c => c.id))
    const kinds = new Set(neetQuestions.map(q => q.kind))
    expect(kinds).toEqual(new Set(['mcq', 'assertion-reason', 'statement', 'match']))
    for (const q of neetQuestions) {
      expect(chapterIds.has(q.chapterId), q.id).toBe(true)
      expect(q.options[q.answer], q.id).toBeTruthy()
      expect(q.explanation.length, q.id).toBeGreaterThan(15)
      expect(q.verified).toBe(true)
    }
  })

  it('applies official NTA +4 / -1 / 0 marking scheme accurately', () => {
    const sample = neetQuestions.slice(0, 4)
    const answers: Record<string, number> = {
      [sample[0]!.id]: sample[0]!.answer,
      [sample[1]!.id]: sample[1]!.answer,
      [sample[2]!.id]: (sample[2]!.answer + 1) % sample[2]!.options.length,
    }
    const result = scoreNeetAttempt(sample, answers)
    expect(result).toEqual({
      score: 7, // 2*4 - 1 = 7
      maxScore: 16,
      correct: 2,
      wrong: 1,
      skipped: 1,
      accuracy: 67,
    })
  })
})
