// components/AdminLayout.jsx — layout principal com sidebar fixa e área de conteúdo
import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAdmin } from '../hooks/useAdmin';
import styles from './AdminLayout.module.css';

// itens do menu lateral
const NAV_ITEMS = [
  { path: '/',           label: 'Dashboard',   icon: '📊', exact: true },
  { path: '/categories', label: 'Categorias',  icon: '📂' },
];

function AdminLayout() {
  const { adminUser, logout } = useAdmin();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false); // sidebar mobile

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={styles.layout}>
      {/* overlay mobile para fechar sidebar */}
      {sidebarOpen && (
        <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />
      )}

      {/* sidebar lateral */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        {/* logo */}
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🎓</span>
          <div>
            <span className={styles.logoTitle}>EduKids</span>
            <span className={styles.logoSub}>Admin Console</span>
          </div>
        </div>

        {/* navegação */}
        <nav className={styles.nav}>
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}   // exact match para rota raiz
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
              }
              onClick={() => setSidebarOpen(false)} // fecha no mobile
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* footer da sidebar com info do admin */}
        <div className={styles.sidebarFooter}>
          <div className={styles.adminInfo}>
            <div className={styles.adminAvatar}>
              {adminUser?.email?.[0]?.toUpperCase() || 'A'} {/* inicial do email */}
            </div>
            <div className={styles.adminDetails}>
              <span className={styles.adminEmail}>{adminUser?.email}</span>
              <span className={styles.adminRole}>Administrador</span>
            </div>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout} title="Sair">
            ⏻
          </button>
        </div>
      </aside>

      {/* área de conteúdo principal */}
      <main className={styles.main}>
        {/* topbar mobile */}
        <div className={styles.topbar}>
          <button
            className={styles.menuBtn}
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          <span className={styles.topbarTitle}>EduKids Admin</span>
        </div>

        {/* conteúdo da rota atual */}
        <div className={styles.content}>
          <Outlet /> {/* renderiza a página filha da rota */}
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
