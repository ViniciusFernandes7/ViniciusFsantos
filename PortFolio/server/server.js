import express from 'express'
import activityRoutes from './routes/activityRoutes.js'
import authRoutes from './routes/authRoutes.js'
import { verificarSessao } from './controllers/authController.js'

try {
  process.loadEnvFile()
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

const app = express()
const PORT = process.env.PORT || 3001

app.use(express.json({ limit: '5mb' }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API funcionando.' })
})

app.use('/api/auth', authRoutes)
app.use('/api/activities', verificarSessao, activityRoutes)

app.use((req, res) => {
  res.status(404).json({ message: 'Rota não encontrada.' })
})

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'JSON inválido.' })
  }

  return res.status(500).json({ message: 'Erro interno do servidor.' })
})

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`)
})
