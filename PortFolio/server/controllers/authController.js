import { randomUUID, timingSafeEqual } from 'node:crypto'

const sessoes = new Map()
const nomeCookie = 'portfolio_sessao'
const duracaoSessao = 8 * 60 * 60 * 1000

function comparar(valor1, valor2) {
  if (typeof valor1 !== 'string' || typeof valor2 !== 'string') return false
  const a = Buffer.from(valor1)
  const b = Buffer.from(valor2)
  return a.length === b.length && timingSafeEqual(a, b)
}

function lerCookie(req) {
  const cookies = req.headers.cookie || ''
  const sessao = cookies.split('; ').find((item) => item.startsWith(nomeCookie + '='))
  return sessao ? decodeURIComponent(sessao.split('=').slice(1).join('=')) : ''
}

export function verificarSessao(req, res, next) {
  const token = lerCookie(req)
  const validade = sessoes.get(token)

  if (!token || !validade || validade < Date.now()) {
    sessoes.delete(token)
    return res.status(401).json({ message: 'Faça login para continuar.' })
  }

  next()
}

export function statusLogin(req, res) {
  const token = lerCookie(req)
  const validade = sessoes.get(token)
  return res.json({ autenticado: Boolean(token && validade && validade >= Date.now()) })
}

export function entrar(req, res) {
  const usuarioCorreto = process.env.LOGIN_USUARIO
  const senhaCorreta = process.env.LOGIN_SENHA
  const { usuario, senha } = req.body || {}

  if (!usuarioCorreto || !senhaCorreta) {
    return res.status(500).json({ message: 'Configure o usuário e a senha no arquivo .env.' })
  }

  if (!comparar(usuario, usuarioCorreto) || !comparar(senha, senhaCorreta)) {
    return res.status(401).json({ message: 'Usuário ou senha incorretos.' })
  }

  const token = randomUUID()
  sessoes.set(token, Date.now() + duracaoSessao)

  res.cookie(nomeCookie, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: false,
    maxAge: duracaoSessao,
    path: '/',
  })

  return res.json({ message: 'Login realizado com sucesso.' })
}

export function sair(req, res) {
  const token = lerCookie(req)
  sessoes.delete(token)
  res.clearCookie(nomeCookie, { httpOnly: true, sameSite: 'strict', path: '/' })
  return res.json({ message: 'Você saiu da sua conta.' })
}
