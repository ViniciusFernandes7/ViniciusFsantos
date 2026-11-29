import { Router } from 'express'
import { verificarSessao } from '../controllers/authController.js'
import {
  listActivities,
  getActivity,
  createActivity,
  updateActivity,
  patchActivity,
  deleteActivity,
} from '../controllers/activityController.js'

const router = Router()

router.get('/', listActivities)
router.get('/:id', getActivity)
router.post('/', verificarSessao, createActivity)
router.put('/:id', verificarSessao, updateActivity)
router.patch('/:id', verificarSessao, patchActivity)
router.delete('/:id', verificarSessao, deleteActivity)

export default router
