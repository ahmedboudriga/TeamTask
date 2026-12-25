import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { PROJECT_STATUS } from '../constants.js';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isAdmin = useSelector((state) => state.auth.user.role === 'admin');

  useEffect(() => {
    api.get('/projects')
      .then(({ data }) => setProjects(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const visible = filter === 'all' ? projects : projects.filter((p) => p.status === filter);

  if (loading) return <p>Chargement…</p>;

  return (
    <>
      <h1>Projets</h1>
      {error && <p className="error">{error}</p>}
      <div className="toolbar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Tous les statuts</option>
          {Object.entries(PROJECT_STATUS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        {isAdmin && <Link to="/projects/new">+ Nouveau projet</Link>}
      </div>

      {visible.length === 0 && <p>Aucun projet.</p>}
      {visible.map((project) => (
        <article key={project._id} className="item">
          <h2><Link to={`/projects/${project._id}`}>{project.title}</Link></h2>
          <p>{project.description}</p>
          <small>{PROJECT_STATUS[project.status]} · {project.members.length} membre(s)</small>
        </article>
      ))}
    </>
  );
}
