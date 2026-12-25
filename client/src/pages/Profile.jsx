import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api.js';

export default function Profile() {
  const [form, setForm] = useState({ bio: '', jobTitle: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/profile')
      .then(({ data }) =>
        setForm({ bio: data.bio ?? '', jobTitle: data.jobTitle ?? '', phone: data.phone ?? '' })
      )
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setMessage('');
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.put('/profile', form);
      setMessage('Profil enregistré');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <p>Chargement…</p>;

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h1>Mon profil</h1>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      <input name="jobTitle" placeholder="Poste" value={form.jobTitle} onChange={handleChange} />
      <input name="phone" placeholder="Téléphone" value={form.phone} onChange={handleChange} />
      <textarea name="bio" placeholder="Bio" value={form.bio} onChange={handleChange} />
      <button>Enregistrer</button>
    </form>
  );
}
