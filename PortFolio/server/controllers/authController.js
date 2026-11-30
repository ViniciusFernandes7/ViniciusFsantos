import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'

const nomeCookie = 'portfolio_sessao'
const duracaoSessao = 8 * 60 * 60 * 1000

function gerarAssinatura(conteudo) {
  const segredo = process.env.LOGIN_TOKEN_SECRET || process.env.LOGIN_SENHA || ''
  return createHmac('sha256', segredo).update(conteudo).digest('base64url')
}

function criarToken() {
  const dados = Buffer.from(JSON.stringify({
    id: randomUUID(),
    exp: Date.now() + duracaoSessao,
  })).toString('base64url')

  return dados + '.' + gerarAssinatura(dados)
}

function validarToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false

  const [dados, assinatura] = token.split('.')
  if (!dados || !assinatura) return false

  const assinaturaEsperada = gerarAssinatura(dados)
  const a = Buffer.from(assinatura)
  const b = Buffer.from(assinaturaEsperada)

  if (a.length !== b.length || !timingSafeEqual(a, b)) return false

  try {
    const sessao = JSON.parse(Buffer.from(dados, 'base64url').toString())
    return Number(sessao.exp) > Date.now()
  } catch {
    return false
  }
}

function lerCookie(req) {
  const cookies = req.headers.cookie || ''
  const sessao = cookies.split('; ').find((item) => item.startsWith(nomeCookie + '='))
  return sessao ? decodeURIComponent(sessao.split('=').slice(1).join('=')) : ''
}

export function verificarSessao(req, res, next) {
  if (!validarToken(lerCookie(req))) {
    return res.status(401).json({ message: 'Faça login para continuar.' })
  }

  next()
}

export function statusLogin(req, res) {
  return res.json({ autenticado: validarToken(lerCookie(req)) })
}

function comparar(valor1, valor2) {
  if (typeof valor1 !== 'string' || typeof valor2 !== 'string') return false
  const a = Buffer.from(valor1)
  const b = Buffer.from(valor2)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function entrar(req, res) {
  const usuarioCorreto = process.env.LOGIN_USUARIO
  const senhaCorreta = process.env.LOGIN_SENHA
  const { usuario, senha } = req.body || {}

  if (!usuarioCorreto || !senhaCorreta) {
    return res.status(500).json({ message: 'Configure LOGIN_USUARIO e LOGIN_SENHA nas variáveis de ambiente da Vercel.' })
  }

  if (!comparar(usuario, usuarioCorreto) || !comparar(senha, senhaCorreta)) {
    return res.status(401).json({ message: 'Usuário ou senha incorretos.' })
  }

  const token = criarToken()

  res.cookie(nomeCookie, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.VERCEL === '1',
    maxAge: duracaoSessao,
    path: '/',
  })

  return res.json({ message: 'Login realizado com sucesso.' })
}

export function sair(req, res) {
  res.clearCookie(nomeCookie, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.VERCEL === '1',
    path: '/',
  })
  return res.json({ message: 'Você saiu da sua conta.' })
}
