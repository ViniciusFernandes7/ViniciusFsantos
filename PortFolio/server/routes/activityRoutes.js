import { Router } from 'express'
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
router.post('/', createActivity)
router.put('/:id', updateActivity)
router.patch('/:id', patchActivity)
router.delete('/:id', deleteActivity)

export default router
