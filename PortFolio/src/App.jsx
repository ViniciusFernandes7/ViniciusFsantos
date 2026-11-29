import { useEffect, useMemo, useState } from 'react'
import './App.css'

const emptyForm = { title: '', description: '', subject: '', image: '' }

function formatarData(value) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

function App() {
  useEffect(() => {
    document.title = 'Portfolio de Vinicius Fernandes'
  }, [])

  const [autenticado, setAutenticado] = useState(false)
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [erroLogin, setErroLogin] = useState('')
  const [mostrarLogin, setMostrarLogin] = useState(false)
  const [activeArea, setActiveArea] = useState('SESI')
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    fetch('/api/auth/status')
      .then((response) => response.json())
      .then((data) => setAutenticado(data.autenticado))
      .catch(() => setErroLogin('Não foi possível verificar o acesso.'))
  }, [])

  useEffect(() => {
    fetch('/api/activities')
      .then((response) => {
        if (!response.ok) throw new Error('Falha ao carregar atividades.')
        return response.json()
      })
      .then((data) => setActivities(data))
      .catch((error) => setNotice(error.message || 'Não foi possível conectar à API.'))
      .finally(() => setLoading(false))
  }, [])

  async function fazerLogin(event) {
    event.preventDefault()
    setErroLogin('')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, senha }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Não foi possível entrar.')
      setAutenticado(true)
      setMostrarLogin(false)
      setSenha('')
    } catch (error) {
      setErroLogin(error.message)
    }
  }

  async function fazerLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setAutenticado(false)
    setMostrarLogin(false)
    setSenha('')
    setUsuario('')
  }

  const areaActivities = useMemo(
    () => activities.filter((item) => item.area === activeArea),
    [activities, activeArea],
  )

  const filteredActivities = areaActivities.filter((item) =>
    `${item.title} ${item.subject} ${item.description}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  function abrirNovaAtividade() {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  function editarAtividade(activity) {
    setEditingId(activity.id)
    setForm({
      title: activity.title,
      description: activity.description || '',
      subject: activity.subject,
      image: activity.image || '',
    })
    setShowForm(true)
  }

  async function selecionarImagem(event) {
    const file = event.target.files[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setNotice('Escolha uma imagem JPG, PNG ou WEBP.')
      event.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setNotice('A imagem deve ter no máximo 2 MB.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => setForm((current) => ({ ...current, image: reader.result }))
    reader.onerror = () => setNotice('Não foi possível carregar essa imagem.')
    reader.readAsDataURL(file)
  }

  async function salvarAtividade(event) {
    event.preventDefault()

    try {
      const response = await fetch(editingId ? `/api/activities/${editingId}` : '/api/activities', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, area: activeArea }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Não foi possível salvar.')

      if (editingId) {
        setActivities((current) => current.map((item) => item.id === editingId ? result : item))
        setNotice('Atividade atualizada e salva.')
      } else {
        setActivities((current) => [result, ...current])
        setNotice('Atividade cadastrada e salva.')
      }

      setShowForm(false)
      setForm(emptyForm)
    } catch (error) {
      setNotice(error.message || 'Erro ao conectar com a API.')
    }
  }

  async function excluirAtividade(id) {
    if (!window.confirm('Tem certeza que deseja excluir esta atividade?')) return

    try {
      const response = await fetch(`/api/activities/${id}`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Não foi possível excluir.')
      setActivities((current) => current.filter((item) => item.id !== id))
      setNotice('Atividade excluída.')
    } catch (error) {
      setNotice(error.message)
    }
  }

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 4000)
    return () => window.clearTimeout(timeout)
  }, [notice])

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Portfólio de Vinicius Fernandes">
          <span className="brand-light">PORTFÓLIO DE VINICIUS FERNANDES</span>
        </a>
        <div className="topbar-actions">
          <span className="system-status"><span className="status-dot" />J.A.R.V.I.S. ONLINE</span>
          {autenticado ? (
            <button className="logout-button" onClick={fazerLogout}>SAIR DA ÁREA ADMIN</button>
          ) : (
            <button className="logout-button" onClick={() => setMostrarLogin((atual) => !atual)}>{mostrarLogin ? 'FECHAR LOGIN' : 'LOGIN ADMIN'}</button>
          )}
        </div>
      </header>

      {mostrarLogin && !autenticado && (
        <form className="login-box login-panel" onSubmit={fazerLogin}>
          <span className="eyebrow">ÁREA ADMINISTRATIVA</span>
          <h2>Entrar para editar</h2>
          <p>O portfólio é público. Faça login somente quando quiser adicionar, editar ou excluir atividades.</p>
          <label>Usuário
            <input value={usuario} onChange={(event) => setUsuario(event.target.value)} autoComplete="username" required />
          </label>
          <label>Senha
            <input type="password" value={senha} onChange={(event) => setSenha(event.target.value)} autoComplete="current-password" required />
          </label>
          {erroLogin && <div className="login-error">{erroLogin}</div>}
          <button className="primary-button" type="submit">ENTRAR</button>
        </form>
      )}

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <h1>Vinicius<br /><span>Fernandes</span></h1>
        </div>
        <div className="reactor-wrap" aria-hidden="true">
          <div className="reactor-glow" />
          <div className="reactor reactor-outer"><div className="reactor reactor-middle"><div className="reactor-core" /></div></div>
        </div>
      </section>

      <section className="about-section" id="sobre">
        <span className="eyebrow">UM POUCO SOBRE MIM</span>
        <h2>Sobre mim</h2>
        <p>Edite este texto no arquivo src/App.jsx para contar um pouco sobre você, seus estudos, seus interesses e seus objetivos.</p>
      </section>

      <section className="ironman-section">
        <div>
          <span className="eyebrow">SISTEMA INSPIRADO NA STARK INDUSTRIES</span>
          <h2>Homem de Ferro</h2>
        </div>
        <p>Tony Stark é um inventor e engenheiro brilhante que desenvolve uma armadura tecnológica para se tornar o Homem de Ferro. Com inteligência, criatividade e tecnologia, ele transforma ideias em soluções. O reator arcano é uma das marcas mais conhecidas de sua armadura e representa a energia que mantém o sistema funcionando.</p>
      </section>

      <section className="workspace" id="areas">
        <div className="section-heading">
          <div><span className="eyebrow">CENTRAL DE ATIVIDADES</span><h2>Meu espaço acadêmico</h2></div>
          <div className="total-count"><strong>{activities.length.toString().padStart(2, '0')}</strong><span>ATIVIDADES<br />REGISTRADAS</span></div>
        </div>

        <div className="area-tabs" role="tablist" aria-label="Área escolar">
          {['SESI', 'SENAI'].map((area) => (
            <button key={area} className={activeArea === area ? 'area-tab active' : 'area-tab'} onClick={() => { setActiveArea(area); setSearch(''); setShowForm(false) }} role="tab" aria-selected={activeArea === area}>
              <span className="tab-symbol">{area === 'SESI' ? '01' : '02'}</span><span><b>{area}</b><small>{area === 'SESI' ? 'ENSINO MÉDIO' : 'FORMAÇÃO TÉCNICA'}</small></span><span className="tab-arrow">↗</span>
            </button>
          ))}
        </div>

        <div className="activity-toolbar">
          <div><span className="eyebrow">ARQUIVO {activeArea}</span><h3>Atividades</h3></div>
          <div className="toolbar-actions">
            <input className="search-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar atividade..." aria-label="Buscar atividade" />
            {autenticado && <button className="primary-button" onClick={abrirNovaAtividade}><span>＋</span> NOVA ATIVIDADE</button>}
          </div>
        </div>

        {notice && <div className="notice" role="status">{notice}</div>}

        {autenticado && showForm && (
          <form className="activity-form" onSubmit={salvarAtividade}>
            <div className="form-heading"><div><span className="eyebrow">{editingId ? 'EDITAR REGISTRO' : 'NOVO REGISTRO'}</span><h3>{editingId ? 'Atualizar atividade' : 'Adicionar atividade'}</h3></div><button type="button" className="close-button" onClick={() => setShowForm(false)} aria-label="Fechar">×</button></div>
            <label>Título da atividade<input required maxLength="80" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Ex.: Projeto de matemática" /></label>
            <label>Matéria ou curso<input required maxLength="60" value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} placeholder="Ex.: Matemática" /></label>
            <label>Descrição<textarea rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Conte um pouco sobre a atividade..." /></label>
            <label>Imagem da atividade <small className="image-help">JPG, PNG ou WEBP · até 2 MB</small><input type="file" accept="image/jpeg,image/png,image/webp" onChange={selecionarImagem} /></label>
            {form.image && <div className="image-preview"><img src={form.image} alt="Prévia da atividade" /><button type="button" className="secondary-button" onClick={() => setForm({ ...form, image: '' })}>REMOVER IMAGEM</button></div>}
            <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>CANCELAR</button><button className="primary-button" type="submit">SALVAR ATIVIDADE</button></div>
          </form>
        )}

        {loading ? (
          <div className="empty-state"><h3>Carregando atividades...</h3><p>Buscando seus registros salvos.</p></div>
        ) : filteredActivities.length ? (
          <div className="activity-list">
            {filteredActivities.map((activity) => (
              <article className="activity-card" key={activity.id}>
                {activity.image ? <img className="activity-image" src={activity.image} alt={activity.title} /> : <div className="activity-icon">✳</div>}
                <div className="activity-info"><span className="activity-subject">{activity.subject}</span><h4>{activity.title}</h4><p>{activity.description || 'Sem descrição.'}</p><small>CRIADA EM {formatarData(activity.createdAt)}{activity.updatedAt ? ` · EDITADA EM ${formatarData(activity.updatedAt)}` : ''}</small></div>
                {autenticado && <div className="activity-actions"><button onClick={() => editarAtividade(activity)} aria-label={`Editar ${activity.title}`}>EDITAR</button><button onClick={() => excluirAtividade(activity.id)} aria-label={`Excluir ${activity.title}`}>EXCLUIR</button></div>}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state"><div className="empty-symbol">＋</div><h3>Nenhuma atividade por aqui</h3><p>{search ? 'Não encontramos resultados para sua busca.' : `Adicione sua primeira atividade do ${activeArea} para começar a organizar seu portfólio.`}</p>{!search && autenticado && <button className="secondary-button" onClick={abrirNovaAtividade}>ADICIONAR ATIVIDADE</button>}</div>
        )}
      </section>
    </main>
  )
}

export default App
