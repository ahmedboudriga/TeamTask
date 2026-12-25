import { useDispatch, useSelector } from 'react-redux';
import { NavLink, Outlet } from 'react-router-dom';
import { logout } from '../store/authSlice.js';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Layout() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <header className="navbar">
        <strong>TeamTask</strong>
        <nav>
          {user ? (
            <>
              <NavLink to="/" end>Tableau de bord</NavLink>
              <NavLink to="/projects">Projets</NavLink>
              <NavLink to="/tasks">Mes tâches</NavLink>
              {user.role === 'admin' && <NavLink to="/users">Utilisateurs</NavLink>}
              <NavLink to="/profile">Profil</NavLink>
              <button onClick={() => dispatch(logout())}>Déconnexion ({user.name})</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Connexion</NavLink>
              <NavLink to="/register">Inscription</NavLink>
            </>
          )}
          <button onClick={toggleTheme}>{theme === 'light' ? 'Mode sombre' : 'Mode clair'}</button>
        </nav>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
