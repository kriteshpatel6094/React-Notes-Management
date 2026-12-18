import { NavLink } from 'react-router-dom'

export default function Header() {
  return (
    <header className="topbar">
      <NavLink to="/" className="brand"><span className="brand-mark">✎</span><span>my<span className="brand-accent">notes</span></span></NavLink>
      <nav className="nav-links" aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/notes">My Notes</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>
      <NavLink to="/new" className="header-create">＋ <span>New note</span></NavLink>
    </header>
  )
}