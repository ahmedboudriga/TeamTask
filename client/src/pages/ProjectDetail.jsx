import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { PROJECT_STATUS } from '../constants.js';
import ProjectMembers from '../components/ProjectMembers.jsx';
import ProjectTasks from '../components/ProjectTasks.jsx';
import ProjectReports from '../components/ProjectReports.jsx';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');
  const isAdmin = useSelector((state) => state.auth.user.role === 'admin');
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/projects/${id}`)
      .then(({ data }) => setProject(data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Supprimer ce projet, ses tâches et ses rapports ?')) return;
    try {
      await api.delete(`/projects/${id}`);
      navigate('/projects');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!project) return error ? <p className="error">{error}</p> : <p>Chargement…</p>;

  return (
    <>
      <h1>{project.title}</h1>
      {error && <p className="error">{error}</p>}
      <p>{project.description}</p>
      <p>
        {PROJECT_STATUS[project.status]}
        {project.deadline && ` · Échéance : ${new Date(project.deadline).toLocaleDateString('fr-FR')}`}
      </p>
      {isAdmin && (
        <div className="toolbar">
          <Link to={`/projects/${id}/edit`}>Modifier</Link>
          <button onClick={handleDelete}>Supprimer</button>
        </div>
      )}
      <ProjectMembers
        projectId={id}
        members={project.members}
        isAdmin={isAdmin}
        onChange={(members) => setProject({ ...project, members })}
      />
      <ProjectTasks projectId={id} members={project.members} />
      <ProjectReports projectId={id} />
    </>
  );
}
