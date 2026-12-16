import { lazy, Suspense } from 'react'
import { BookOpen, FlaskConical, GraduationCap, RotateCcw } from 'lucide-react'
import type { AtlasPart } from '../../core/catalog'
import type { AppRoute, LabPage, ResourceTab } from '../../core/router'
import type { LabTopic } from '../../modules/lab/catalog'
import './teaching.css'

export type { ResourceTab }

const NeetLearn = lazy(() => import('../neet/NeetLearn'))
const NeetPractice = lazy(() => import('../neet/NeetPractice'))
const NeetRevision = lazy(() => import('../neet/NeetRevision'))
const LabWorkspace = lazy(() => import('../lab/LabWorkspace'))

interface Props {
  tab: ResourceTab
  chapterId?: string | undefined
  labTopicId?: LabTopic['id'] | undefined
  labAtlas?: AtlasPart | undefined
  labPage?: LabPage | undefined
  onNavigate: (next: Extract<AppRoute, { section: 'resources' }>) => void
  onOpenAtlasId: (atlasId: string) => void
  onOpenAtlasPart: (part: AtlasPart, selection?: string) => void
}

export default function StudyResources({
  tab,
  chapterId,
  labTopicId,
  labAtlas,
  labPage,
  onNavigate,
  onOpenAtlasId,
  onOpenAtlasPart,
}: Props) {
  const openLab = (tid: LabTopic['id']) =>
    onNavigate({ section: 'resources', tab: 'labs', labTopicId: tid, labPage: 'lab' })
  const openPractice = (cid?: string) =>
    onNavigate({ section: 'resources', tab: 'practice', ...(cid ? { chapterId: cid } : {}) })

  return (
    <div>
      <nav className="resources-subnav" aria-label="Study resources sections">
        <button
          type="button"
          className={tab === 'syllabus' ? 'active' : ''}
          onClick={() =>
            onNavigate({
              section: 'resources',
              tab: 'syllabus',
              ...(chapterId ? { chapterId } : {}),
            })
          }
        >
          <BookOpen size={15} /> Syllabus & Notes
        </button>
        <button
          type="button"
          className={tab === 'labs' ? 'active' : ''}
          onClick={() =>
            onNavigate({
              section: 'resources',
              tab: 'labs',
              ...(labTopicId ? { labTopicId } : {}),
              ...(labAtlas ? { labAtlasId: labAtlas.id } : {}),
              ...(labPage ? { labPage } : {}),
            })
          }
        >
          <FlaskConical size={15} /> All 3D Lab Models
        </button>
        <button
          type="button"
          className={tab === 'practice' ? 'active' : ''}
          onClick={() => openPractice(undefined)}
        >
          <GraduationCap size={15} /> Practice MCQs
        </button>
        <button
          type="button"
          className={tab === 'revision' ? 'active' : ''}
          onClick={() => onNavigate({ section: 'resources', tab: 'revision' })}
        >
          <RotateCcw size={15} /> Revision & Flashcards
        </button>
      </nav>

      {tab === 'syllabus' && (
        <Suspense fallback={<div className="lab-loading">Loading syllabus…</div>}>
          <NeetLearn
            initialChapterId={chapterId}
            onSelectChapter={cid =>
              onNavigate({ section: 'resources', tab: 'syllabus', chapterId: cid })
            }
            onOpenAtlas={onOpenAtlasId}
            onOpenLab={openLab}
            onOpenPractice={cid => openPractice(cid)}
          />
        </Suspense>
      )}
      {tab === 'practice' && (
        <Suspense fallback={<div className="lab-loading">Loading practice…</div>}>
          <NeetPractice
            initialChapterId={chapterId}
            onSelectChapter={cid => openPractice(cid)}
          />
        </Suspense>
      )}
      {tab === 'revision' && (
        <Suspense fallback={<div className="lab-loading">Loading revision…</div>}>
          <NeetRevision
            onOpenAtlasPart={part => onOpenAtlasPart(part)}
            onOpenLabTopic={openLab}
          />
        </Suspense>
      )}
      {tab === 'labs' && (
        <Suspense fallback={<div className="lab-loading">Loading 3D study lab…</div>}>
          <LabWorkspace
            {...(labTopicId ? { initialTopic: labTopicId } : {})}
            {...(labAtlas ? { initialAtlas: labAtlas } : {})}
            {...(labPage ? { initialPage: labPage } : {})}
            onSelectTopic={tid => openLab(tid)}
            onSelectAtlas={part =>
              onNavigate({ section: 'resources', tab: 'labs', labAtlasId: part.id, labPage: 'parts' })
            }
            onSelectPage={page =>
              page === 'lab'
                ? onNavigate({
                    section: 'resources',
                    tab: 'labs',
                    ...(labTopicId ? { labTopicId } : {}),
                    labPage: 'lab',
                  })
                : page === 'parts' && labAtlas
                  ? onNavigate({
                      section: 'resources',
                      tab: 'labs',
                      labAtlasId: labAtlas.id,
                      labPage: 'parts',
                    })
                  : onNavigate({ section: 'resources', tab: 'labs', labPage: page })
            }
            onAtlas={onOpenAtlasPart}
          />
        </Suspense>
      )}
    </div>
  )
}
