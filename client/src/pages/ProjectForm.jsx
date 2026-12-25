import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { PROJECT_STATUS } from '../constants.js';

const emptyForm = { title: '', description: '', status: 'planned', deadline: '' };

export default function ProjectForm() {
  const { id } = useParams(); // présent = modification
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) {
      setForm(emptyForm);
      return;
    }
    api.get(`/projects/${id}`)
      .then(({ data }) =>
        setForm({
          title: data.title,
          description: data.description,
          status: data.status,
          deadline: data.deadline?.slice(0, 10) ?? '',
        })
      )
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const body = { ...form, deadline: form.deadline || null };
    try {
      const { data } = id ? await api.put(`/projects/${id}`, body) : await api.post('/projects', body);
      navigate(`/projects/${data._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h1>{id ? 'Modifier le projet' : 'Nouveau projet'}</h1>
      {error && <p className="error">{error}</p>}
      <input name="title" placeholder="Titre" value={form.title} onChange={handleChange} required />
      <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} />
      <select name="status" value={form.status} onChange={handleChange}>
        {Object.entries(PROJECT_STATUS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <input name="deadline" type="date" value={form.deadline} onChange={handleChange} />
      <button disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
    </form>
  );
}
