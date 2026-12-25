import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/', label: 'Tableau de bord' },
  { to: '/projects', label: 'Projets' },
  { to: '/tasks', label: 'Mes tâches' },
  { to: '/users', label: 'Utilisateurs' },
  { to: '/profile', label: 'Profil' },
  { to: '/login', label: 'Connexion' },
];

export default function Layout() {
  return (
    <>
      <header className="navbar">
        <strong>TeamTask</strong>
        <nav>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
