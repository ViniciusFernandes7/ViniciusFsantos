import { randomUUID } from 'node:crypto'
import {
  getAllActivities,
  getActivityById,
  createActivity as saveActivity,
  updateActivity as saveUpdate,
  deleteActivity as removeActivity,
} from '../models/activityModel.js'

const areas = ['SESI', 'SENAI']

function validateActivity(data = {}, partial = false) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Envie os dados como um objeto JSON.'
  }

  const allowedFields = ['title', 'description', 'subject', 'area', 'image']
  const hasInvalidField = Object.keys(data).some((field) => !allowedFields.includes(field))

  if (hasInvalidField) return 'Campo inválido.'

  if (partial && Object.keys(data).length === 0) {
    return 'Informe pelo menos um campo para atualizar.'
  }

  if (!partial && (!data.title || !data.subject || !data.area)) {
    return 'Título, matéria e área são obrigatórios.'
  }

  if (data.title !== undefined && (typeof data.title !== 'string' || !data.title.trim())) {
    return 'Informe um título válido.'
  }

  if (data.subject !== undefined && (typeof data.subject !== 'string' || !data.subject.trim())) {
    return 'Informe uma matéria válida.'
  }

  if (data.image !== undefined && data.image !== '' && (typeof data.image !== 'string' || !/^data:image\\/(jpeg|png|webp);base64,/.test(data.image))) {\n    return 'A imagem deve ser JPG, PNG ou WEBP.'\n  }\n\n  if (data.image && data.image.length > 2800000) return 'A imagem deve ter no máximo 2 MB.'\n\n  if (data.description !== undefined && typeof data.description !== 'string') {
    return 'A descrição deve ser um texto.'
  }

  if (data.area !== undefined && !areas.includes(data.area)) {
    return 'A área deve ser SESI ou SENAI.'
  }

  if (data.title && data.title.length > 80) return 'O título deve ter até 80 caracteres.'
  if (data.subject && data.subject.length > 60) return 'A matéria deve ter até 60 caracteres.'

  return null
}

function cleanData(data = {}) {
  const cleaned = { ...data }

  for (const field of ['title', 'description', 'subject']) {
    if (typeof cleaned[field] === 'string') cleaned[field] = cleaned[field].trim()
  }

  return cleaned
}

export async function listActivities(req, res) {
  try {
    let activities = await getAllActivities()
    const { area, search } = req.query

    if (area) activities = activities.filter((item) => item.area === area.toUpperCase())
    if (search) {
      const term = search.toLowerCase()
      activities = activities.filter((item) =>
        `${item.title} ${item.subject} ${item.description}`.toLowerCase().includes(term),
      )
    }

    return res.json(activities)
  } catch {
    return res.status(500).json({ message: 'Não foi possível carregar as atividades.' })
  }
}

export async function getActivity(req, res) {
  try {
    const activity = await getActivityById(req.params.id)

    if (!activity) return res.status(404).json({ message: 'Atividade não encontrada.' })

    return res.json(activity)
  } catch {
    return res.status(500).json({ message: 'Não foi possível buscar a atividade.' })
  }
}

export async function createActivity(req, res) {
  const error = validateActivity(req.body)

  if (error) return res.status(400).json({ message: error })

  try {
    const data = cleanData(req.body)
    const activity = {
      id: randomUUID(),
      ...data,
      description: data.description || '',
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }

    await saveActivity(activity)
    return res.status(201).json(activity)
  } catch {
    return res.status(500).json({ message: 'Não foi possível cadastrar a atividade.' })
  }
}

export async function updateActivity(req, res) {
  const error = validateActivity(req.body)

  if (error) return res.status(400).json({ message: error })

  try {
    const data = cleanData(req.body)
    const activity = await saveUpdate(req.params.id, {
      ...data,
      description: data.description || '',
      updatedAt: new Date().toISOString(),
    })

    if (!activity) return res.status(404).json({ message: 'Atividade não encontrada.' })

    return res.json(activity)
  } catch {
    return res.status(500).json({ message: 'Não foi possível atualizar a atividade.' })
  }
}

export async function patchActivity(req, res) {
  const error = validateActivity(req.body, true)

  if (error) return res.status(400).json({ message: error })

  try {
    const activity = await saveUpdate(req.params.id, {
      ...cleanData(req.body),
      updatedAt: new Date().toISOString(),
    })

    if (!activity) return res.status(404).json({ message: 'Atividade não encontrada.' })

    return res.json(activity)
  } catch {
    return res.status(500).json({ message: 'Não foi possível atualizar a atividade.' })
  }
}

export async function deleteActivity(req, res) {
  try {
    const deleted = await removeActivity(req.params.id)

    if (!deleted) return res.status(404).json({ message: 'Atividade não encontrada.' })

    return res.status(200).json({ message: 'Atividade excluída com sucesso.' })
  } catch {
    return res.status(500).json({ message: 'Não foi possível excluir a atividade.' })
  }
}
