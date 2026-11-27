import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const folder = path.dirname(fileURLToPath(import.meta.url))
const dataFile = path.join(folder, '..', 'data', 'activities.json')

export async function getAllActivities() {
  try {
    const data = await fs.readFile(dataFile, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

export async function saveAllActivities(activities) {
  await fs.writeFile(dataFile, JSON.stringify(activities, null, 2))
}
