import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const folder = path.dirname(fileURLToPath(import.meta.url))
const dataFolder = path.join(folder, '..', 'data')
const dataFile = path.join(dataFolder, 'activities.json')
let saveQueue = Promise.resolve()

async function readActivities() {
  await fs.mkdir(dataFolder, { recursive: true })
  try {
    const data = await fs.readFile(dataFile, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    await fs.writeFile(dataFile, '[]', 'utf8')
    return []
  }
}

function saveActivities(activities) {
  const save = async () => {
    await fs.mkdir(dataFolder, { recursive: true })
    const temporaryFile = `${dataFile}.tmp`
    const backupFile = `${dataFile}.bak`

    try {
      await fs.copyFile(dataFile, backupFile)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }

    await fs.writeFile(temporaryFile, JSON.stringify(activities, null, 2), 'utf8')
    await fs.rename(temporaryFile, dataFile)
  }

  saveQueue = saveQueue.then(save, save)
  return saveQueue
}

export async function getAllActivities() {
  return readActivities()
}

export async function getActivityById(id) {
  const activities = await readActivities()
  return activities.find((activity) => activity.id === id)
}

export async function createActivity(activity) {
  const activities = await readActivities()
  activities.unshift(activity)
  await saveActivities(activities)
  return activity
}

export async function updateActivity(id, data) {
  const activities = await readActivities()
  const index = activities.findIndex((activity) => activity.id === id)

  if (index === -1) return null

  activities[index] = { ...activities[index], ...data }
  await saveActivities(activities)
  return activities[index]
}

export async function deleteActivity(id) {
  const activities = await readActivities()
  const updatedActivities = activities.filter((activity) => activity.id !== id)

  if (updatedActivities.length === activities.length) return false

  await saveActivities(updatedActivities)
  return true
}
