import { useEffect, useMemo, useState } from 'react'
import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import Header from './components/Header.jsx'
import NoteCard from './components/NoteCard.jsx'
import NoteForm from './components/NoteForm.jsx'

const STORAGE_KEY = 'kritesh-react-notes-v1'

function readNotes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : [
      { id: crypto.randomUUID(), title: 'Welcome to My Notes', content: 'This is your personal notes manager. Create, edit, search and delete notes. Your notes are saved automatically in this browser.', color: 'blue', updatedAt: new Date().toISOString() },
      { id: crypto.randomUUID(), title: 'Week 3 Internship Task', content: 'Build a React Notes Management Application using Vite, React Hooks, reusable components, React Router and Local Storage.', color: 'purple', updatedAt: new Date().toISOString() }
    ]
  } catch {
    return []
  }
}

function App() {
  const [notes, setNotes] = useState(readNotes)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
  }, [notes])

  function saveNote(note) {
    setNotes(current => {
      const exists = current.some(item => item.id === note.id)
      return exists
        ? current.map(item => item.id === note.id ? { ...note, updatedAt: new Date().toISOString() } : item)
        : [{ ...note, id: crypto.randomUUID(), updatedAt: new Date().toISOString() }, ...current]
    })
  }

  function deleteNote(id) {
    if (window.confirm('Are you sure you want to delete this note?')) {
      setNotes(current => current.filter(note => note.id !== id))
    }
  }

  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage notes={notes} />} />
          <Route path="/notes" element={<NotesPage notes={notes} onDelete={deleteNote} />} />
          <Route path="/new" element={<EditorPage onSave={saveNote} />} />
          <Route path="/edit/:id" element={<EditorPage notes={notes} onSave={saveNote} />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">Made with <span>♥</span> using React · Notes stay in your browser</footer>
    </div>
  )
}

function HomePage({ notes }) {
  const recent = [...notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 3)
  return (
    <>
      <section className="hero">
        <div className="eyebrow">YOUR PERSONAL WORKSPACE</div>
        <h1>Capture your <span>ideas.</span></h1>
        <p>A simple, beautiful place to write things down and keep your thoughts organized.</p>
        <div className="hero-actions">
          <NavLink className="button primary" to="/new">＋ Create a note</NavLink>
          <NavLink className="button secondary" to="/notes">View all notes</NavLink>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="art-note art-one">Ideas<br/>become things.</div><div className="art-note art-two">✦</div><div className="art-note art-three">Remember<br/>this!</div></div>
      </section>
      <section className="section-heading">
        <div><div className="eyebrow">YOUR COLLECTION</div><h2>Recently updated</h2></div>
        <NavLink className="text-link" to="/notes">See all →</NavLink>
      </section>
      {recent.length ? <div className="notes-grid">{recent.map(note => <NoteCard key={note.id} note={note} />)}</div> : <EmptyState />}
    </>
  )
}

function NotesPage({ notes, onDelete }) {
  const [search, setSearch] = useState('')
  const filtered = useMemo(() => notes.filter(note =>
    `${note.title} ${note.content}`.toLowerCase().includes(search.toLowerCase())
  ), [notes, search])
  return (
    <>
      <section className="page-heading">
        <div><div className="eyebrow">YOUR COLLECTION</div><h1>All notes <span className="count">{notes.length}</span></h1><p>Everything you want to remember, in one place.</p></div>
        <NavLink className="button primary" to="/new">＋ New note</NavLink>
      </section>
      <label className="search-box"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your notes..." aria-label="Search notes" />{search && <button onClick={() => setSearch('')} aria-label="Clear search">×</button>}</label>
      {filtered.length ? <div className="notes-grid">{filtered.map(note => <NoteCard key={note.id} note={note} onDelete={onDelete} />)}</div> : <EmptyState searched={Boolean(search)} />}
    </>
  )
}

function EditorPage({ notes = [], onSave }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const existing = notes.find(note => note.id === id)
  const [title, setTitle] = useState(existing?.title || '')
  const [content, setContent] = useState(existing?.content || '')
  const [color, setColor] = useState(existing?.color || 'blue')

  useEffect(() => {
    setTitle(existing?.title || '')
    setContent(existing?.content || '')
    setColor(existing?.color || 'blue')
  }, [id, existing?.title, existing?.content, existing?.color])

  function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim() && !content.trim()) return
    onSave({ id, title: title.trim() || 'Untitled note', content: content.trim(), color })
    navigate('/notes')
  }

  if (id && !existing) return <NotFound />
  return (
    <section className="editor-wrap">
      <button className="back-link" onClick={() => navigate(-1)}>← Back</button>
      <div className="eyebrow">{id ? 'EDIT YOUR THOUGHT' : 'A FRESH PAGE'}</div>
      <h1>{id ? 'Edit note' : 'Create a note'}</h1>
      <form className="note-form" onSubmit={handleSubmit}>
        <label className="field-label" htmlFor="note-title">Title</label>
        <input id="note-title" className="title-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Give your note a title..." maxLength="90" />
        <label className="field-label" htmlFor="note-content">Your note</label>
        <textarea id="note-content" value={content} onChange={e => setContent(e.target.value)} placeholder="Start writing your thoughts here..." rows="12" />
        <div className="form-bottom">
          <div><span className="field-label">Note color</span><div className="color-options">
            {['blue', 'purple', 'yellow', 'green'].map(option => <button type="button" key={option} aria-label={`${option} color`} aria-pressed={color === option} className={`color-dot ${option} ${color === option ? 'selected' : ''}`} onClick={() => setColor(option)} />)}
          </div></div>
          <div className="form-actions"><button type="button" className="button secondary" onClick={() => navigate(-1)}>Cancel</button><button className="button primary" type="submit">Save note</button></div>
        </div>
      </form>
    </section>
  )
}

function AboutPage() {
  return <section className="about-card"><div className="eyebrow">ABOUT THIS PROJECT</div><h1>Notes, made simple.</h1><p>My Notes is a Week 3 internship project built with React.js and Vite. It demonstrates reusable components, React Hooks, React Router, CRUD operations, search and browser Local Storage.</p><div className="tech-pills"><span>React</span><span>Vite</span><span>JavaScript</span><span>CSS</span><span>React Router</span><span>Local Storage</span></div></section>
}

function EmptyState({ searched = false }) {
  return <div className="empty-state"><div className="empty-icon">✎</div><h3>{searched ? 'No matching notes' : 'Your page is waiting'}</h3><p>{searched ? 'Try another search term.' : 'Create your first note and it will appear here.'}</p>{!searched && <NavLink className="button primary" to="/new">Create your first note</NavLink>}</div>
}

function NotFound() {
  return <div className="empty-state"><div className="empty-icon">?</div><h3>Page not found</h3><p>The page you are looking for does not exist.</p><NavLink className="button primary" to="/">Go home</NavLink></div>
}

export default App