import app from './app.js'

try {
  process.loadEnvFile()
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

const PORT = process.env.PORT || 3001

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`)
})
