import { randomUUID } from 'node:crypto'
import { getAllActivities, saveAllActivities } from '../models/activityModel.js'

export async function listActivities(req, res) {
  try {
    const activities = await getAllActivities()
    res.json(activities)
  } catch {
    res.status(500).json({ message: 'Não foi possível carregar as atividades.' })
  }
}

export async function createActivity(req, res) {
  const { title, description = '', subject, area } = req.body

  if (!title?.trim() || !subject?.trim() || !['SESI', 'SENAI'].includes(area)) {
    return res.status(400).json({ message: 'Informe título, matéria e uma área válida.' })
  }

  try {
    const activities = await getAllActivities()
    const activity = {
      id: randomUUID(),
      title: title.trim(),
      description: description.trim(),
      subject: subject.trim(),
      area,
      createdAt: new Date().toISOString(),
    }

    activities.unshift(activity)
    await saveAllActivities(activities)
    res.status(201).json(activity)
  } catch {
    res.status(500).json({ message: 'Não foi possível salvar a atividade.' })
  }
}

export async function updateActivity(req, res) {
  const { title, description = '', subject } = req.body

  if (!title?.trim() || !subject?.trim()) {
    return res.status(400).json({ message: 'Título e matéria são obrigatórios.' })
  }

  try {
    const activities = await getAllActivities()
    const index = activities.findIndex((item) => item.id === req.params.id)

    if (index === -1) {
      return res.status(404).json({ message: 'Atividade não encontrada.' })
    }

    activities[index] = {
      ...activities[index],
      title: title.trim(),
      description: description.trim(),
      subject: subject.trim(),
      updatedAt: new Date().toISOString(),
    }

    await saveAllActivities(activities)
    res.json(activities[index])
  } catch {
    res.status(500).json({ message: 'Não foi possível atualizar a atividade.' })
  }
}

export async function deleteActivity(req, res) {
  try {
    const activities = await getAllActivities()
    const updatedActivities = activities.filter((item) => item.id !== req.params.id)

    if (updatedActivities.length === activities.length) {
      return res.status(404).json({ message: 'Atividade não encontrada.' })
    }

    await saveAllActivities(updatedActivities)
    res.status(204).end()
  } catch {
    res.status(500).json({ message: 'Não foi possível excluir a atividade.' })
  }
}
