import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api, { getErrorMessage } from '../services/api.js';

const emptyForm = { title: '', content: '', progress: 0 };

export default function ProjectReports({ projectId }) {
  const user = useSelector((state) => state.auth.user);
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    api.get(`/reports?project=${projectId}`)
      .then(({ data }) => setReports(data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [projectId, version]);

  const run = async (request) => {
    setError('');
    try {
      await request;
      setVersion((v) => v + 1);
      return true;
    } catch (err) {
      setError(getErrorMessage(err));
      return false;
    }
  };

  const reset = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const request = editingId
      ? api.put(`/reports/${editingId}`, form)
      : api.post('/reports', { ...form, project: projectId });
    if (await run(request)) reset();
  };

  const startEdit = (report) => {
    setEditingId(report._id);
    setForm({ title: report.title, content: report.content, progress: report.progress });
  };

  const remove = (reportId) => {
    if (window.confirm('Supprimer ce rapport ?')) run(api.delete(`/reports/${reportId}`));
  };

  return (
    <section className="item">
      <h2>Rapports</h2>
      {error && <p className="error">{error}</p>}
      {reports.length === 0 && <p>Aucun rapport.</p>}
      <ul>
        {reports.map((report) => (
          <li key={report._id}>
            <strong>{report.title}</strong> · {report.progress} % · {report.author?.name}
            <p>{report.content}</p>
            {(user.role === 'admin' || String(report.author?._id) === String(user.id)) && (
              <>
                <button onClick={() => startEdit(report)}>Modifier</button>{' '}
                <button onClick={() => remove(report._id)}>Supprimer</button>
              </>
            )}
          </li>
        ))}
      </ul>

      <form className="stack" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Modifier le rapport' : 'Nouveau rapport'}</h3>
        <input name="title" placeholder="Titre" value={form.title} onChange={handleChange} required />
        <textarea name="content" placeholder="Contenu" value={form.content} onChange={handleChange} required />
        <label>
          Avancement (%) <input name="progress" type="number" min="0" max="100" value={form.progress} onChange={handleChange} required />
        </label>
        <button>{editingId ? 'Enregistrer' : 'Publier'}</button>
        {editingId && <button type="button" onClick={reset}>Annuler</button>}
      </form>
    </section>
  );
}
