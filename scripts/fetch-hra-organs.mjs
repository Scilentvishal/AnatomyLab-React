import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const OUT_DIR = resolve('public/models/hra')

const ORGANS = [
  {
    id: 'kidney',
    file: 'kidney.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/kidney-male-left/v1.3/assets/3d-vh-m-kidney-l.glb',
  },
  {
    id: 'heart',
    file: 'heart.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/heart-male/v1.3/assets/3d-vh-m-heart.glb',
  },
  {
    id: 'liver',
    file: 'liver.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/liver-male/v1.2/assets/3d-vh-m-liver.glb',
  },
  {
    id: 'pancreas',
    file: 'pancreas.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/pancreas-male/v1.3/assets/3d-vh-m-pancreas.glb',
  },
  {
    id: 'bladder',
    file: 'bladder.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/urinary-bladder-male/v1.2/assets/3d-vh-m-urinary-bladder.glb',
  },
  {
    id: 'spleen',
    file: 'spleen.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/spleen-male/v1.3/assets/3d-vh-m-spleen.glb',
  },
]

await mkdir(OUT_DIR, { recursive: true })

for (const item of ORGANS) {
  const res = await fetch(item.url)
  if (!res.ok) throw new Error(`Failed to fetch ${item.url}: ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const magic = buf.slice(0, 4).toString('ascii')
  if (magic !== 'glTF') throw new Error(`Invalid glTF header in ${item.file}: ${magic}`)
  const len = buf.readUInt32LE(12)
  const json = JSON.parse(buf.slice(20, 20 + len).toString('utf8'))
  const dest = resolve(OUT_DIR, item.file)
  await writeFile(dest, buf)
  console.log(
    `${item.id}: ${(buf.length / 1024).toFixed(0)} KB, ${json.meshes?.length ?? 0} meshes -> ${item.file}`,
  )
}
