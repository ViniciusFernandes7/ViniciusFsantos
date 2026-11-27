import { useEffect, useMemo, useState } from 'react'
import './App.css'

function formatDate(value) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

function App() {
  const [activeArea, setActiveArea] = useState('SESI')
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState({ title: '', description: '', subject: '' })

  useEffect(() => {
    fetch('/api/activities')
      .then((response) => {
        if (!response.ok) throw new Error('Falha ao carregar atividades.')
        return response.json()
      })
      .then(setActivities)
      .catch(() => setNotice('Não foi possível conectar à API. Confira se o servidor está ligado.'))
      .finally(() => setLoading(false))
  }, [])

  const areaActivities = useMemo(
    () => activities.filter((item) => item.area === activeArea),
    [activities, activeArea],
  )

  const filteredActivities = areaActivities.filter((item) =>
    `${item.title} ${item.subject} ${item.description}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  function openNewForm() {
    setEditingId(null)
    setForm({ title: '', description: '', subject: '' })
    setShowForm(true)
  }

  function openEditForm(activity) {
    setEditingId(activity.id)
    setForm({
      title: activity.title,
      description: activity.description,
      subject: activity.subject,
    })
    setShowForm(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      const response = await fetch(editingId ? `/api/activities/${editingId}` : '/api/activities', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, area: activeArea }),
      })
      const result = response.status === 204 ? null : await response.json()
      if (!response.ok) throw new Error(result?.message || 'Não foi possível salvar.')
      if (editingId) {
        setActivities((current) => current.map((item) => item.id === editingId ? result : item))
        setNotice('Atividade atualizada com sucesso.')
      } else {
        setActivities((current) => [result, ...current])
        setNotice('Atividade adicionada com sucesso.')
      }
      setShowForm(false)
      setForm({ title: '', description: '', subject: '' })
    } catch (error) {
      setNotice(error.message || 'Erro ao conectar com a API.')
    }
  }

  async function removeActivity(id) {
    if (!window.confirm('Tem certeza que deseja excluir esta atividade?')) return
    try {
      const response = await fetch(`/api/activities/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Não foi possível excluir a atividade.')
      setActivities((current) => current.filter((item) => item.id !== id))
      setNotice('Atividade excluída.')
    } catch (error) {
      setNotice(error.message)
    }
  }

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 3000)
    return () => window.clearTimeout(timeout)
  }, [notice])

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Iron Portfólio - início">
          <span className="brand-mark">A</span>
          <span>IRON<span className="brand-light">PORTFÓLIO</span></span>
        </a>
        <div className="system-status"><span className="status-dot" /> STARK SYSTEMS <span className="status-divider">/</span> STUDENT AREA</div>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <span className="eyebrow"><span /> SISTEMA DE ORGANIZAÇÃO ACADÊMICA</span>
          <h1>Seu conhecimento.<br /><span>Seu legado.</span></h1>
          <p>Organize suas atividades, acompanhe sua evolução e mantenha sua jornada escolar em um só lugar.</p>
          <a className="hero-link" href="#areas">ACESSAR MEU PORTFÓLIO <span>↓</span></a>
        </div>
        <div className="reactor-wrap" aria-label="Reator Arc ilustrativo">
          <div className="reactor-glow" />
          <div className="reactor reactor-outer"><div className="reactor reactor-middle"><div className="reactor-core"><span>STARK</span></div></div></div>
          <span className="reactor-caption">ARC REACTOR <b>ONLINE</b></span>
        </div>
        <div className="hero-index">MK<span>01</span></div>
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
            <button className="primary-button" onClick={openNewForm}><span>＋</span> NOVA ATIVIDADE</button>
          </div>
        </div>

        {notice && <div className="notice" role="status">{notice}</div>}

        {showForm && (
          <form className="activity-form" onSubmit={handleSubmit}>
            <div className="form-heading"><div><span className="eyebrow">{editingId ? 'EDITAR REGISTRO' : 'NOVO REGISTRO'}</span><h3>{editingId ? 'Atualizar atividade' : 'Adicionar atividade'}</h3></div><button type="button" className="close-button" onClick={() => setShowForm(false)} aria-label="Fechar">×</button></div>
            <label>Título da atividade<input required maxLength="80" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Ex.: Projeto de matemática" /></label>
            <label>Matéria ou curso<input required maxLength="60" value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} placeholder="Ex.: Matemática" /></label>
            <label>Descrição<textarea rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Conte um pouco sobre a atividade..." /></label>
            <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>CANCELAR</button><button className="primary-button" type="submit">SALVAR ATIVIDADE</button></div>
          </form>
        )}

        {loading ? (
          <div className="empty-state"><h3>Carregando atividades...</h3><p>Conectando ao sistema Stark.</p></div>
        ) : filteredActivities.length ? (
          <div className="activity-list">
            {filteredActivities.map((activity) => (
              <article className="activity-card" key={activity.id}>
                <div className="activity-icon">✳</div>
                <div className="activity-info"><span className="activity-subject">{activity.subject}</span><h4>{activity.title}</h4><p>{activity.description || 'Sem descrição.'}</p><small>CRIADA EM {formatDate(activity.createdAt)}{activity.updatedAt ? ` · EDITADA EM ${formatDate(activity.updatedAt)}` : ''}</small></div>
                <div className="activity-actions"><button onClick={() => openEditForm(activity)} aria-label={`Editar ${activity.title}`}>EDITAR</button><button onClick={() => removeActivity(activity.id)} aria-label={`Excluir ${activity.title}`}>EXCLUIR</button></div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state"><div className="empty-symbol">＋</div><h3>Nenhuma atividade por aqui</h3><p>{search ? 'Não encontramos resultados para sua busca.' : `Adicione sua primeira atividade do ${activeArea} para começar a organizar seu portfólio.`}</p>{!search && <button className="secondary-button" onClick={openNewForm}>ADICIONAR ATIVIDADE</button>}</div>
        )}
      </section>

      <footer className="footer"><span>IRON PORTFÓLIO <b>© 2026</b></span><span>DESENVOLVIDO COM FOCO NO FUTURO <i>◆</i></span></footer>
    </main>
  )
}

export default App
