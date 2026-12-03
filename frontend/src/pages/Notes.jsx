import { useEffect, useMemo, useState } from 'react';
import { FilePlus2, NotebookPen, Search, Tag, Trash2, Save, X, Download, BookOpenCheck, BookmarkPlus, ExternalLink, Layers, RotateCcw, Check } from 'lucide-react';
import { API, useAuth } from '../context/AuthContext';
import { getRoleProfile } from '../lib/roleProfile';
import { useSearchParams } from 'react-router-dom';
import { STUDY_CATEGORIES, STUDY_NOTES } from '../lib/studyNotes';

const empty = { title: '', content: '', tags: '', type: 'note' };
const dateLabel = (value) => { const date = new Date(value); return Number.isNaN(date.valueOf()) ? 'Just now' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); };
const typeLabel = (type) => ({ note: 'Full note', snippet: 'Short snippet', code: 'Code snippet', formula: 'Formula / flashcard' }[type] || 'Full note');
const downloadNote = (note) => {
  const extension = note.type === 'code' ? 'txt' : 'md';
  const content = `# ${note.title}\n\n${note.type && note.type !== 'note' ? `Type: ${typeLabel(note.type)}\n\n` : ''}${note.content}\n${note.tags?.length ? `\nTags: ${note.tags.join(', ')}\n` : ''}`;
  const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = `${note.title.replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'safalpath-note'}.${extension}`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const defaultStudyCategory = (trackId) => ({
  medical: 'Medical (MBBS)',
  law: 'Law',
  business: 'Business',
  engineering: 'Engineering',
  design: 'Design',
  tech: 'Computing',
}[trackId] || 'All subjects');

export default function Notes() {
  const { user } = useAuth();
  const roleProfile = getRoleProfile(user);
  const [searchParams] = useSearchParams();
  const requestedSubject = searchParams.get('subject') || '';
  const [notes, setNotes] = useState([]); const [draft, setDraft] = useState(empty); const [editing, setEditing] = useState(null);
  const [semesters, setSemesters] = useState([]); const [query, setQuery] = useState(requestedSubject); const [kind, setKind] = useState('all'); const [libraryCategory, setLibraryCategory] = useState(() => defaultStudyCategory(roleProfile.trackId));
  useEffect(() => { setLibraryCategory(defaultStudyCategory(roleProfile.trackId)); }, [roleProfile.trackId]);
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState(''); const [libraryMessage, setLibraryMessage] = useState('');
  const [deckOpen, setDeckOpen] = useState(false); const [deckIdx, setDeckIdx] = useState(0); const [flipped, setFlipped] = useState(false); const [masteredIds, setMasteredIds] = useState([]);
  useEffect(() => { Promise.allSettled([API.get('/user/notes'), API.get('/user/semesters')]).then(([noteResult, semesterResult]) => { if (noteResult.status === 'fulfilled') setNotes(noteResult.value.data.notes || []); else setError(noteResult.reason.response?.data?.error || 'Could not load your notes.'); if (semesterResult.status === 'fulfilled') setSemesters(semesterResult.value.data.semesters || []); }).finally(() => setLoading(false)); }, []);
  const filtered = useMemo(() => notes.filter((note) => (kind === 'all' || (kind === 'notes' ? !note.type || note.type === 'note' : note.type && note.type !== 'note')) && `${note.title} ${note.content} ${(note.tags || []).join(' ')}`.toLowerCase().includes(query.toLowerCase())), [notes, query, kind]);
  const subjects = useMemo(() => semesters.flatMap((term) => (term.courses || []).map((course) => course.name).filter(Boolean)), [semesters]);
  const studyLibrary = useMemo(() => STUDY_NOTES.filter((item) => (libraryCategory === 'All subjects' || item.category === libraryCategory) && (!query.trim() || `${item.subject} ${item.title} ${item.content} ${item.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase()))), [libraryCategory, query]);
  const flashDeck = useMemo(() => {
    const userCards = notes.map((n) => ({
      id: n._id,
      front: n.title,
      back: n.content,
      tag: typeLabel(n.type),
    }));
    const studyCards = studyLibrary.slice(0, 8).map((s) => ({
      id: `study-${s.id}`,
      front: `${s.subject}: ${s.title}`,
      back: s.content,
      tag: s.category,
    }));
    return userCards.length ? [...userCards, ...studyCards] : studyCards;
  }, [notes, studyLibrary]);
  const currentCard = flashDeck[deckIdx % Math.max(1, flashDeck.length)];
  const openNew = () => { setEditing('new'); setDraft(empty); setError(''); };
  const openNote = (note) => { setEditing(note._id); setDraft({ title: note.title, content: note.content, tags: (note.tags || []).join(', '), type: note.type || 'note' }); setError(''); };
  const closeEditor = () => { setEditing(null); setDraft(empty); setError(''); };
  const save = async (event) => {
    event.preventDefault(); setSaving(true); setError('');
    const payload = { title: draft.title.trim(), content: draft.content.trim(), type: draft.type, tags: draft.tags.split(',').map((tag) => tag.trim()).filter(Boolean) };
    try { const { data } = editing === 'new' ? await API.post('/user/notes', payload) : await API.put(`/user/notes/${editing}`, payload); setNotes(data.notes || []); closeEditor(); }
    catch (err) { setError(err.response?.data?.error || 'Could not save this note.'); }
    finally { setSaving(false); }
  };
  const saveStudyNote = async (item) => {
    setError(''); setLibraryMessage('');
    try { const { data } = await API.post('/user/notes', { title: item.title, content: item.content, type: 'note', tags: [item.subject, 'Exam revision', ...item.tags].slice(0, 8) }); setNotes(data.notes || []); setLibraryMessage(`Saved "${item.title}" to My notes.`); }
    catch (err) { setError(err.response?.data?.error || 'Could not save this study note.'); }
  };
  const remove = async (id) => { if (!window.confirm('Delete this note?')) return; setError(''); try { const { data } = await API.delete(`/user/notes/${id}`); setNotes(data.notes || []); if (editing === id) closeEditor(); } catch (err) { setError(err.response?.data?.error || 'Could not delete this note.'); } };
  return <div className="notes-page space-y-6">
    <header className="notes-heading"><div><span className="eyebrow"><NotebookPen size={14}/> {roleProfile.trackLabel.toUpperCase()} · LEARNING LIBRARY</span><h1 className="page-title">Save the useful bits.</h1><p className="page-subtitle">Notes and quick revision sheets tailored to {roleProfile.degree} and your {roleProfile.role} goals.</p></div><div className="notes-heading-actions"><button type="button" className="secondary-button" onClick={() => { setDeckOpen((v) => !v); setDeckIdx(0); setFlipped(false); }}><Layers size={15}/> {deckOpen ? 'Close flashcards' : `Study flashcards (${flashDeck.length})`}</button><button className="primary-button" onClick={openNew}><FilePlus2 size={16}/> New note or snippet</button></div></header>
    {deckOpen && currentCard && (
      <section className="theme-card flashcard-deck-box" aria-label="Active recall flashcard deck">
        <div className="flashcard-deck-top">
          <span>ACTIVE RECALL · CARD {(deckIdx % flashDeck.length) + 1} / {flashDeck.length}</span>
          <span>✓ {masteredIds.length} mastered</span>
        </div>
        <button type="button" className={`flashcard-stage ${flipped ? 'is-flipped' : ''}`} onClick={() => setFlipped((f) => !f)}>
          <small>{currentCard.tag} · {flipped ? 'ANSWER / NOTES (TAP TO FLIP)' : 'PROMPT (TAP TO REVEAL)'}</small>
          <h3>{flipped ? currentCard.back : currentCard.front}</h3>
        </button>
        <div className="flashcard-controls">
          <button type="button" className="secondary-button" onClick={() => { setFlipped(false); setDeckIdx((i) => (i + 1) % flashDeck.length); }}><RotateCcw size={14}/> Review again</button>
          <button type="button" className="primary-button" onClick={() => { setMasteredIds((m) => (m.includes(currentCard.id) ? m : [...m, currentCard.id])); setFlipped(false); setDeckIdx((i) => (i + 1) % flashDeck.length); }}><Check size={15}/> Got it · Next</button>
        </div>
      </section>
    )}
    <nav className="notes-kind-tabs" aria-label="Filter notes">{[['all','All items'],['notes','Full notes'],['snippets','Short snippets']].map(([value, label]) => <button key={value} className={kind === value ? 'active' : ''} onClick={() => setKind(value)}>{label}<span>{value === 'all' ? notes.length : value === 'notes' ? notes.filter((note) => !note.type || note.type === 'note').length : notes.filter((note) => note.type && note.type !== 'note').length}</span></button>)}</nav>
    <div className="notes-search theme-card"><Search size={17}/><input aria-label="Search notes and study topics" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search subjects, exam topics, your notes…"/><span>{notes.length} saved</span></div>
    {query.trim() && <div className="notes-search-resources"><b>More resources for “{query.trim()}”</b><a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${query.trim()} lecture exam revision`)}`} target="_blank" rel="noreferrer"><BookOpenCheck size={14}/> Video lessons <ExternalLink size={12}/></a><a href={`https://www.google.com/search?q=${encodeURIComponent(`${query.trim()} exam notes study guide`)}`} target="_blank" rel="noreferrer"><Search size={14}/> Web notes <ExternalLink size={12}/></a></div>}
    {error && !editing && <p className="form-error" role="alert">{error}</p>}
    {libraryMessage && <p className="semester-status" role="status">{libraryMessage}</p>}
    <section className="study-library-section"><header className="study-library-heading"><div><span className="eyebrow"><BookOpenCheck size={14}/> SUBJECT REVISION LIBRARY</span><h2>Study notes for the things you are learning.</h2><p>Quick, exam-focused topic notes you can save to your library and download. Use them as revision starters and check details against your course material.</p></div></header>{subjects.length > 0 && <div className="study-subject-chips"><b>Your semester subjects</b>{subjects.map((subject, index) => <button key={`${subject}-${index}`} onClick={() => setQuery(subject)}>{subject}</button>)}</div>}<nav className="study-category-tabs" aria-label="Study note subjects">{STUDY_CATEGORIES.map((category) => <button key={category} className={libraryCategory === category ? 'active' : ''} onClick={() => setLibraryCategory(category)}>{category}</button>)}</nav>{studyLibrary.length ? <div className="study-library-grid">{studyLibrary.map((item) => <article className="study-note-card theme-card" key={item.id}><div className="study-note-meta"><span>{item.category}</span><b>{item.subject}</b></div><h3>{item.title}</h3><p>{item.content}</p><div className="study-note-tags">{item.tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}</div><footer><button className="secondary-button" onClick={() => downloadNote(item)}><Download size={14}/> Download</button><button className="primary-button" disabled={notes.some((note) => note.title === item.title)} onClick={() => saveStudyNote(item)}><BookmarkPlus size={14}/>{notes.some((note) => note.title === item.title) ? 'Saved' : 'Save to My notes'}</button></footer></article>)}</div> : <p className="notes-empty theme-card">No starter notes match this search yet. Clear the subject search or choose another area; you can still write your own notes below.</p>}</section>
    <div className="my-notes-heading"><h2>My notes</h2><p>Your saved class notes, snippets, and personal revision material.</p></div>
    {editing !== null && <form className="note-editor theme-card" onSubmit={save}><div className="note-editor-heading"><div><span className="eyebrow">{editing === 'new' ? 'NEW NOTE' : 'EDIT NOTE'}</span><h2>{editing === 'new' ? 'Capture an idea' : 'Update your note'}</h2></div><button type="button" aria-label="Close editor" className="icon-button" onClick={closeEditor}><X size={17}/></button></div><label>Format<select value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })}><option value="note">Full note · no length limit for study notes</option><option value="snippet">Short snippet · up to 1,600 characters</option><option value="code">Code snippet · up to 1,600 characters</option><option value="formula">Formula / flashcard · up to 1,600 characters</option></select></label><label>Title<input autoFocus required maxLength={120} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="e.g. Database indexing revision"/></label><label>{draft.type === 'note' ? 'Note content' : 'Short content'}<textarea required maxLength={draft.type === 'note' ? 12000 : 1600} rows={draft.type === 'note' ? 8 : 5} value={draft.content} onChange={(event) => setDraft({ ...draft, content: event.target.value })} placeholder={draft.type === 'code' ? 'Paste a compact code example…' : draft.type === 'formula' ? 'Formula or question → answer…' : draft.type === 'snippet' ? 'One concise concept or reminder…' : 'Write class notes, practice reflections, ideas, plans…'}/><small>{draft.content.length} / {draft.type === 'note' ? 12000 : 1600}</small></label><label>Tags <small>comma separated</small><input value={draft.tags} onChange={(event) => setDraft({ ...draft, tags: event.target.value })} placeholder="semester, placement, project"/></label>{error && <p className="form-error" role="alert">{error}</p>}<div className="note-editor-actions"><button type="button" className="secondary-button" onClick={closeEditor}>Cancel</button><button className="primary-button" disabled={saving}><Save size={15}/>{saving ? 'Saving…' : 'Save note'}</button></div></form>}
    {loading ? <section className="theme-card notes-empty">Loading your notes…</section> : filtered.length ? <section className="notes-grid">{filtered.map((note) => <article className={`note-card theme-card ${note.type && note.type !== 'note' ? 'note-card-snippet' : ''}`} key={note._id}><div className="note-card-top"><span><NotebookPen size={15}/>{dateLabel(note.updatedAt)}</span><div><button aria-label={`Download ${note.title}`} title="Download note" onClick={() => downloadNote(note)}><Download size={15}/></button><button aria-label={`Delete ${note.title}`} onClick={() => remove(note._id)}><Trash2 size={15}/></button></div></div><span className="note-type-badge">{typeLabel(note.type)}</span><h2><button className="note-open-button" onClick={() => openNote(note)}>{note.title}</button></h2><p>{note.content}</p>{note.tags?.length > 0 && <div className="note-tags">{note.tags.map((tag) => <span key={tag}><Tag size={11}/>{tag}</span>)}</div>}</article>)}</section> : <section className="theme-card notes-empty"><div><NotebookPen size={25}/></div><h2>{query ? 'No saved items match that search.' : 'Your learning library starts here.'}</h2><p>{query ? 'Try a different phrase or tag.' : 'Save a full set of class notes or a short formula, flashcard, or code example. Download any item when you need it offline.'}</p>{!query && <button className="secondary-button" onClick={openNew}><FilePlus2 size={15}/> Create your first item</button>}</section>}
  </div>;
}
