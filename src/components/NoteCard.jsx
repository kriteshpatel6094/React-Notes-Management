import { Link } from 'react-router-dom'

export default function NoteCard({ note, onDelete }) {
  const date = new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  return (
    <article className={`note-card ${note.color || 'blue'}`}>
      <div className="note-card-top"><span className="note-symbol">✎</span><span className="note-date">{date}</span></div>
      <h3>{note.title || 'Untitled note'}</h3>
      <p>{note.content || 'No additional text.'}</p>
      <div className="note-card-bottom"><Link to={`/edit/${note.id}`} className="edit-link">Edit note ↗</Link>{onDelete && <button className="delete-link" onClick={() => onDelete(note.id)}>Delete</button>}</div>
    </article>
  )
}