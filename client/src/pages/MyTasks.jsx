import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import StatusSelect from '../components/StatusSelect.jsx';

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/tasks/mine')
      .then(({ data }) => setTasks(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const changeStatus = async (taskId, status) => {
    setError('');
    try {
      await api.put(`/tasks/${taskId}`, { status });
      setTasks((list) => list.map((t) => (t._id === taskId ? { ...t, status } : t)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <p>Chargement…</p>;

  return (
    <>
      <h1>Mes tâches</h1>
      {error && <p className="error">{error}</p>}
      {tasks.length === 0 && <p>Aucune tâche assignée.</p>}
      {tasks.map((task) => (
        <article key={task._id} className="item">
          <h2>{task.title}</h2>
          <p><Link to={`/projects/${task.project?._id}`}>{task.project?.title}</Link></p>
          <StatusSelect value={task.status} onChange={(status) => changeStatus(task._id, status)} />
        </article>
      ))}
    </>
  );
}
