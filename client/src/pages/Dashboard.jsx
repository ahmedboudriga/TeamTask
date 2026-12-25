import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';

function StatCard({ label, value, to }) {
  const content = (
    <>
      <strong className="stat">{value}</strong>
      <span>{label}</span>
    </>
  );
  return to ? <Link className="item" to={to}>{content}</Link> : <div className="item">{content}</div>;
}

export default function Dashboard() {
  const user = useSelector((state) => state.auth.user);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    api.get('/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Chargement…</p>;

  return (
    <>
      <h1>Bonjour {user.name}</h1>
      <div className="grid">
        <StatCard label={isAdmin ? 'Projets' : 'Mes projets'} value={stats.projects} to="/projects" />
        <StatCard label={isAdmin ? 'Tâches' : 'Mes tâches'} value={stats.tasks} to={isAdmin ? undefined : '/tasks'} />
        <StatCard label="Rapports" value={stats.reports} />
        {isAdmin && <StatCard label="Utilisateurs" value={stats.users} to="/users" />}
      </div>
    </>
  );
}
