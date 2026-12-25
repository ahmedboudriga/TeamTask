import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api.js';

export default function ProjectMembers({ projectId, members, isAdmin, onChange }) {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    api.get('/users')
      .then(({ data }) => setUsers(data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [isAdmin]);

  const available = users.filter((u) => !members.some((m) => m._id === u._id));

  // Ajout et retrait renvoient le projet à jour
  const update = async (request) => {
    setError('');
    try {
      const { data } = await request;
      onChange(data.members);
      setUserId('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const addMember = (e) => {
    e.preventDefault();
    update(api.post(`/projects/${projectId}/members`, { userId }));
  };

  return (
    <section className="item">
      <h2>Membres</h2>
      {error && <p className="error">{error}</p>}
      {members.length === 0 && <p>Aucun membre.</p>}
      <ul>
        {members.map((member) => (
          <li key={member._id}>
            {member.name} ({member.email}){' '}
            {isAdmin && (
              <button onClick={() => update(api.delete(`/projects/${projectId}/members/${member._id}`))}>
                Retirer
              </button>
            )}
          </li>
        ))}
      </ul>
      {isAdmin && (
        <form className="toolbar" onSubmit={addMember}>
          <select value={userId} onChange={(e) => setUserId(e.target.value)} required>
            <option value="">Choisir un utilisateur</option>
            {available.map((u) => (
              <option key={u._id} value={u._id}>{u.name}</option>
            ))}
          </select>
          <button>Ajouter</button>
        </form>
      )}
    </section>
  );
}
