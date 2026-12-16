import { describe, expect, it } from 'vitest'
import { buildPath, parseRoute, type AppRoute } from './router'

describe('URL router', () => {
  it('parses root and unknown paths as explore', () => {
    expect(parseRoute('/')).toEqual({ section: 'explore' })
    expect(parseRoute('/explore')).toEqual({ section: 'explore' })
    expect(parseRoute('/nonexistent/route')).toEqual({ section: 'explore' })
  })

  it('round-trips anatomy body, system, part, and lesson routes', () => {
    const routes: AppRoute[] = [
      { section: 'anatomy', viewMode: 'body' },
      { section: 'anatomy', viewMode: 'split', group: 'vessels' },
      { section: 'anatomy', viewMode: 'detail', partId: 'heart' },
      { section: 'anatomy', viewMode: 'split', partId: 'heart', selection: 'Left ventricle' },
      { section: 'anatomy', viewMode: 'detail', moduleId: 'cardiovascular', lessonId: 'cycle' },
    ]
    for (const r of routes) {
      const path = buildPath(r)
      const [pathname, search] = path.split('?')
      expect(parseRoute(pathname!, search ? `?${search}` : '')).toEqual(r)
    }
  })

  it('round-trips lessons and teaching routes', () => {
    const routes: AppRoute[] = [
      { section: 'lessons' },
      { section: 'lessons', lessonId: 'lesson-breathing' },
      { section: 'teaching' },
      { section: 'teaching', modelId: 'sarcomere-detail' },
    ]
    for (const r of routes) {
      expect(parseRoute(buildPath(r))).toEqual(r)
    }
  })

  it('round-trips study resources routes', () => {
    const routes: Extract<AppRoute, { section: 'resources' }>[] = [
      { section: 'resources', tab: 'syllabus' },
      { section: 'resources', tab: 'syllabus', chapterId: 'ch-15-body-fluids-circulation' },
      { section: 'resources', tab: 'practice' },
      { section: 'resources', tab: 'practice', chapterId: 'ch-14-breathing-gases' },
      { section: 'resources', tab: 'revision' },
      { section: 'resources', tab: 'labs' },
      { section: 'resources', tab: 'labs', labTopicId: 'nephron', labPage: 'lab' },
      { section: 'resources', tab: 'labs', labAtlasId: 'heart', labPage: 'parts' },
      { section: 'resources', tab: 'labs', labPage: 'assessment' },
    ]
    for (const r of routes) {
      const parsed = parseRoute(buildPath(r))
      if (r.tab === 'labs' && r.labTopicId) {
        expect(parsed).toEqual({ ...r, labPage: 'lab' })
      } else {
        expect(parsed).toEqual(r)
      }
    }
  })

  it('handles invalid atlas parts, lab topics, and malformed encodings safely', () => {
    expect(parseRoute('/anatomy/part/not-a-real-part')).toEqual({ section: 'anatomy', viewMode: 'body' })
    expect(parseRoute('/resources/labs/not-a-topic')).toEqual({ section: 'resources', tab: 'labs' })
    expect(parseRoute('/lessons/%E0%A4%A')).toEqual({ section: 'lessons', lessonId: '%E0%A4%A' })
  })
})
