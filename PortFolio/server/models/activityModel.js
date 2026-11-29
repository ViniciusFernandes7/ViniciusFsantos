import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const folder = path.dirname(fileURLToPath(import.meta.url))
const dataFolder = path.join(folder, '..', 'data')
const dataFile = path.join(dataFolder, 'activities.json')
let changeQueue = Promise.resolve()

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

async function saveActivities(activities) {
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

function changeData(callback) {
  const change = () => callback()
  changeQueue = changeQueue.then(change, change)
  return changeQueue
}

export async function getAllActivities() {
  return readActivities()
}

export async function getActivityById(id) {
  const activities = await readActivities()
  return activities.find((activity) => activity.id === id)
}

export function createActivity(activity) {
  return changeData(async () => {
    const activities = await readActivities()
    activities.unshift(activity)
    await saveActivities(activities)
    return activity
  })
}

export function updateActivity(id, data) {
  return changeData(async () => {
    const activities = await readActivities()
    const index = activities.findIndex((activity) => activity.id === id)

    if (index === -1) return null

    activities[index] = { ...activities[index], ...data }
    await saveActivities(activities)
    return activities[index]
  })
}

export function deleteActivity(id) {
  return changeData(async () => {
    const activities = await readActivities()
    const updatedActivities = activities.filter((activity) => activity.id !== id)

    if (updatedActivities.length === activities.length) return false

    await saveActivities(updatedActivities)
    return true
  })
}
