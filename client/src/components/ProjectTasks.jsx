import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api, { getErrorMessage } from '../services/api.js';
import { PRIORITY, TASK_STATUS } from '../constants.js';
import StatusSelect from './StatusSelect.jsx';

const emptyForm = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '', assignedTo: '' };

export default function ProjectTasks({ projectId, members }) {
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user.role === 'admin';
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // change = rechargement

  useEffect(() => {
    api.get(`/tasks?project=${projectId}`)
      .then(({ data }) => setTasks(data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [projectId, members, version]);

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
    const body = { ...form, dueDate: form.dueDate || null, assignedTo: form.assignedTo || null };
    const request = editingId
      ? api.put(`/tasks/${editingId}`, body)
      : api.post('/tasks', { ...body, project: projectId });
    if (await run(request)) reset();
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate?.slice(0, 10) ?? '',
      assignedTo: task.assignedTo?._id ?? '',
    });
  };

  const remove = (taskId) => {
    if (window.confirm('Supprimer cette tâche ?')) run(api.delete(`/tasks/${taskId}`));
  };

  return (
    <section className="item">
      <h2>Tâches</h2>
      {error && <p className="error">{error}</p>}
      {tasks.length === 0 && <p>Aucune tâche.</p>}
      <ul>
        {tasks.map((task) => (
          <li key={task._id}>
            <strong>{task.title}</strong> · {PRIORITY[task.priority]} · {task.assignedTo?.name ?? 'Non assignée'}{' '}
            {isAdmin || String(task.assignedTo?._id) === String(user.id) ? (
              <StatusSelect value={task.status} onChange={(status) => run(api.put(`/tasks/${task._id}`, { status }))} />
            ) : (
              <em>{TASK_STATUS[task.status]}</em>
            )}
            {isAdmin && (
              <>
                {' '}<button onClick={() => startEdit(task)}>Modifier</button>
                {' '}<button onClick={() => remove(task._id)}>Supprimer</button>
              </>
            )}
            {task.description && <p>{task.description}</p>}
          </li>
        ))}
      </ul>

      {isAdmin && (
        <form className="stack" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Modifier la tâche' : 'Nouvelle tâche'}</h3>
          <input name="title" placeholder="Titre" value={form.title} onChange={handleChange} required />
          <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} />
          <select name="priority" value={form.priority} onChange={handleChange}>
            {Object.entries(PRIORITY).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <select name="assignedTo" value={form.assignedTo} onChange={handleChange}>
            <option value="">Non assignée</option>
            {members.map((m) => (
              <option key={m._id} value={m._id}>{m.name}</option>
            ))}
          </select>
          <input name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
          <button>{editingId ? 'Enregistrer' : 'Ajouter'}</button>
          {editingId && <button type="button" onClick={reset}>Annuler</button>}
        </form>
      )}
    </section>
  );
}
