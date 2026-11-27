import express from 'express'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'

const app = express()
const PORT = process.env.PORT || 3001
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataFile = path.join(__dirname, 'data', 'activities.json')

app.use(express.json())

async function readActivities() {
  try {
    return JSON.parse(await fs.readFile(dataFile, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

async function saveActivities(activities) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true })
  await fs.writeFile(dataFile, JSON.stringify(activities, null, 2))
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Iron Portfolio API' })
})

app.get('/api/activities', async (_req, res) => {
  try {
    res.json(await readActivities())
  } catch {
    res.status(500).json({ message: 'Não foi possível carregar as atividades.' })
  }
})

app.post('/api/activities', async (req, res) => {
  const { title, description = '', subject, area } = req.body
  if (!title?.trim() || !subject?.trim() || !['SESI', 'SENAI'].includes(area)) {
    return res.status(400).json({ message: 'Informe título, matéria e uma área válida.' })
  }

  try {
    const activities = await readActivities()
    const activity = {
      id: randomUUID(),
      title: title.trim(),
      description: description.trim(),
      subject: subject.trim(),
      area,
      createdAt: new Date().toISOString(),
    }
    activities.unshift(activity)
    await saveActivities(activities)
    res.status(201).json(activity)
  } catch {
    res.status(500).json({ message: 'Não foi possível salvar a atividade.' })
  }
})

app.put('/api/activities/:id', async (req, res) => {
  const { title, description = '', subject } = req.body
  if (!title?.trim() || !subject?.trim()) {
    return res.status(400).json({ message: 'Título e matéria são obrigatórios.' })
  }

  try {
    const activities = await readActivities()
    const index = activities.findIndex((item) => item.id === req.params.id)
    if (index === -1) return res.status(404).json({ message: 'Atividade não encontrada.' })

    activities[index] = {
      ...activities[index],
      title: title.trim(),
      description: description.trim(),
      subject: subject.trim(),
      updatedAt: new Date().toISOString(),
    }
    await saveActivities(activities)
    res.json(activities[index])
  } catch {
    res.status(500).json({ message: 'Não foi possível atualizar a atividade.' })
  }
})

app.delete('/api/activities/:id', async (req, res) => {
  try {
    const activities = await readActivities()
    const updated = activities.filter((item) => item.id !== req.params.id)
    if (updated.length === activities.length) {
      return res.status(404).json({ message: 'Atividade não encontrada.' })
    }
    await saveActivities(updated)
    res.status(204).end()
  } catch {
    res.status(500).json({ message: 'Não foi possível excluir a atividade.' })
  }
})

app.listen(PORT, () => {
  console.log(`Iron Portfolio API rodando em http://localhost:${PORT}`)
})
