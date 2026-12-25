import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api.js';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/users')
      .then(({ data }) => setUsers(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Chargement…</p>;

  return (
    <>
      <h1>Utilisateurs</h1>
      {error && <p className="error">{error}</p>}
      {users.map((u) => (
        <article key={u._id} className="item">
          <strong>{u.name}</strong> · {u.email} · {u.role === 'admin' ? 'Admin' : 'Membre'}
        </article>
      ))}
    </>
  );
}
