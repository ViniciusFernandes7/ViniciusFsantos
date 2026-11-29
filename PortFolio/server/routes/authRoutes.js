import { Router } from 'express'
import { entrar, sair, statusLogin } from '../controllers/authController.js'

const router = Router()

router.get('/status', statusLogin)
router.post('/login', entrar)
router.post('/logout', sair)

export default router
