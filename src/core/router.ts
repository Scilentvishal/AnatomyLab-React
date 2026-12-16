import { useSyncExternalStore } from 'react'
import { getAtlasPart, groups, type GroupId } from './catalog'
import { getTopic, type LabTopic } from '../modules/lab/catalog'
import { lessons, type ModuleId } from '../modules/syllabus/lessons'

export type ResourceTab = 'syllabus' | 'practice' | 'revision' | 'labs'
export type LabPage = 'lab' | 'library' | 'tutor' | 'assessment' | 'parts'
export type AnatomyViewMode = 'body' | 'detail' | 'split'

export type AppRoute =
  | { section: 'explore' }
  | {
      section: 'anatomy'
      viewMode: AnatomyViewMode
      group?: GroupId
      partId?: string
      selection?: string
      moduleId?: ModuleId
      lessonId?: string
    }
  | { section: 'lessons'; lessonId?: string }
  | { section: 'teaching'; modelId?: string }
  | {
      section: 'resources'
      tab: ResourceTab
      chapterId?: string
      labTopicId?: LabTopic['id']
      labAtlasId?: string
      labPage?: LabPage
    }

const DEFAULT_ROUTE: AppRoute = { section: 'explore' }
const NAVIGATE_EVENT = 'anatomylab:navigate'
const LAB_PAGES = new Set<LabPage>(['lab', 'library', 'tutor', 'assessment', 'parts'])

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function isGroupId(value: string): value is GroupId {
  return groups.some(g => g.id === value)
}

function isModuleId(value: string): value is ModuleId {
  return Object.prototype.hasOwnProperty.call(lessons, value)
}

function isLabPage(value: string): value is LabPage {
  return LAB_PAGES.has(value as LabPage)
}

function parseViewMode(value: string | null, fallback: AnatomyViewMode): AnatomyViewMode {
  return value === 'body' || value === 'detail' || value === 'split' ? value : fallback
}

export function parseRoute(pathname: string, search = ''): AppRoute {
  const cleanPath = pathname.replace(/\/+$/, '') || '/'
  const segments = cleanPath === '/' ? [] : cleanPath.slice(1).split('/').map(safeDecode)
  const params = new URLSearchParams(search)
  const head = segments[0]

  if (!head || head === 'explore') {
    return { section: 'explore' }
  }

  if (head === 'anatomy') {
    const kind = segments[1]
    const rawId = segments[2]
    if (kind === 'part' && rawId) {
      const part = getAtlasPart(rawId)
      if (part) {
        const sub = params.get('sub') ?? undefined
        return {
          section: 'anatomy',
          viewMode: parseViewMode(params.get('view'), 'detail'),
          partId: part.id,
          ...(sub ? { selection: sub } : {}),
        }
      }
    }
    if (kind === 'system' && rawId && isGroupId(rawId)) {
      return {
        section: 'anatomy',
        viewMode: parseViewMode(params.get('view'), 'body'),
        group: rawId,
      }
    }
    if (kind === 'lesson' && rawId && isModuleId(rawId)) {
      const rawLesson = segments[3]
      const validLesson =
        rawLesson && lessons[rawId].some(l => l.id === rawLesson) ? rawLesson : undefined
      return {
        section: 'anatomy',
        viewMode: parseViewMode(params.get('view'), 'detail'),
        moduleId: rawId,
        ...(validLesson ? { lessonId: validLesson } : {}),
      }
    }
    return {
      section: 'anatomy',
      viewMode: parseViewMode(params.get('view'), 'body'),
    }
  }

  if (head === 'lessons') {
    const lessonId = segments[1]
    return lessonId ? { section: 'lessons', lessonId } : { section: 'lessons' }
  }

  if (head === 'teaching') {
    const modelId = segments[1]
    return modelId ? { section: 'teaching', modelId } : { section: 'teaching' }
  }

  if (head === 'resources') {
    const tabRaw = segments[1]
    if (!tabRaw || tabRaw === 'syllabus') {
      const chapterId = segments[2]
      return {
        section: 'resources',
        tab: 'syllabus',
        ...(chapterId ? { chapterId } : {}),
      }
    }
    if (tabRaw === 'practice') {
      const chapterId = segments[2]
      return {
        section: 'resources',
        tab: 'practice',
        ...(chapterId ? { chapterId } : {}),
      }
    }
    if (tabRaw === 'revision') {
      return { section: 'resources', tab: 'revision' }
    }
    if (tabRaw === 'labs') {
      const sub = segments[2]
      const third = segments[3]
      if (sub === 'parts' && third) {
        const part = getAtlasPart(third)
        if (part) {
          return {
            section: 'resources',
            tab: 'labs',
            labAtlasId: part.id,
            labPage: 'parts',
          }
        }
      }
      if (sub === 'view' && third && isLabPage(third)) {
        return {
          section: 'resources',
          tab: 'labs',
          labPage: third,
        }
      }
      if (sub) {
        const topic = getTopic(sub)
        if (topic) {
          return {
            section: 'resources',
            tab: 'labs',
            labTopicId: topic.id,
            labPage: 'lab',
          }
        }
      }
      return { section: 'resources', tab: 'labs' }
    }
    return { section: 'resources', tab: 'syllabus' }
  }

  return DEFAULT_ROUTE
}

export function buildPath(route: AppRoute): string {
  switch (route.section) {
    case 'explore':
      return '/'
    case 'anatomy': {
      const params = new URLSearchParams()
      if (route.partId) {
        if (route.viewMode !== 'detail') params.set('view', route.viewMode)
        if (route.selection) params.set('sub', route.selection)
        const qs = params.toString()
        return `/anatomy/part/${encodeURIComponent(route.partId)}${qs ? `?${qs}` : ''}`
      }
      if (route.moduleId) {
        if (route.viewMode !== 'detail') params.set('view', route.viewMode)
        const qs = params.toString()
        const base = route.lessonId
          ? `/anatomy/lesson/${encodeURIComponent(route.moduleId)}/${encodeURIComponent(route.lessonId)}`
          : `/anatomy/lesson/${encodeURIComponent(route.moduleId)}`
        return `${base}${qs ? `?${qs}` : ''}`
      }
      if (route.group) {
        if (route.viewMode !== 'body') params.set('view', route.viewMode)
        const qs = params.toString()
        return `/anatomy/system/${encodeURIComponent(route.group)}${qs ? `?${qs}` : ''}`
      }
      if (route.viewMode !== 'body') params.set('view', route.viewMode)
      const qs = params.toString()
      return `/anatomy${qs ? `?${qs}` : ''}`
    }
    case 'lessons':
      return route.lessonId ? `/lessons/${encodeURIComponent(route.lessonId)}` : '/lessons'
    case 'teaching':
      return route.modelId ? `/teaching/${encodeURIComponent(route.modelId)}` : '/teaching'
    case 'resources': {
      if (route.tab === 'syllabus') {
        return route.chapterId
          ? `/resources/syllabus/${encodeURIComponent(route.chapterId)}`
          : '/resources/syllabus'
      }
      if (route.tab === 'practice') {
        return route.chapterId
          ? `/resources/practice/${encodeURIComponent(route.chapterId)}`
          : '/resources/practice'
      }
      if (route.tab === 'revision') {
        return '/resources/revision'
      }
      if (route.labAtlasId) {
        return `/resources/labs/parts/${encodeURIComponent(route.labAtlasId)}`
      }
      if (route.labPage && route.labPage !== 'lab') {
        return `/resources/labs/view/${encodeURIComponent(route.labPage)}`
      }
      if (route.labTopicId) {
        return `/resources/labs/${encodeURIComponent(route.labTopicId)}`
      }
      return '/resources/labs'
    }
  }
}

export function navigate(route: AppRoute, options?: { replace?: boolean }): void {
  if (typeof window === 'undefined') return
  const target = buildPath(route)
  const current = window.location.pathname + window.location.search
  if (target === current) return
  if (options?.replace) {
    window.history.replaceState(null, '', target)
  } else {
    window.history.pushState(null, '', target)
  }
  window.dispatchEvent(new Event(NAVIGATE_EVENT))
}

let cachedKey = ''
let cachedRoute: AppRoute = DEFAULT_ROUTE

function getSnapshot(): AppRoute {
  if (typeof window === 'undefined') return DEFAULT_ROUTE
  const key = window.location.pathname + window.location.search
  if (key !== cachedKey) {
    cachedKey = key
    cachedRoute = parseRoute(window.location.pathname, window.location.search)
  }
  return cachedRoute
}

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener('popstate', callback)
  window.addEventListener(NAVIGATE_EVENT, callback)
  return () => {
    window.removeEventListener('popstate', callback)
    window.removeEventListener(NAVIGATE_EVENT, callback)
  }
}

export function useRoute(): AppRoute {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_ROUTE)
}
