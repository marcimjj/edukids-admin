// pages/DashboardPage.jsx — visão geral do painel admin
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories, getActivities } from '../services/api';
import styles from './DashboardPage.module.css';

function DashboardPage() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]); // todas as categorias
  const [totalActs,  setTotalActs]  = useState(0);  // total de atividades
  const [loading,    setLoading]    = useState(true);

  // carrega os dados ao montar
  useEffect(() => {
    async function load() {
      try {
        const res = await getCategories();
        setCategories(res.data);
        // conta total de atividades somando as de todas as categorias
        const total = res.data.reduce((a, c) => a + (c.activity_count || 0), 0);
        setTotalActs(total);
      } catch (e) {
        console.error('Erro ao carregar dashboard:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const activeCategories = categories.filter(c => c.active).length; // categorias ativas

  return (
    <div className={styles.page}>
      {/* título da página */}
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
        <p className={styles.pageSub}>Visão geral do conteúdo do EduKids</p>
      </div>

      {/* cards de métricas */}
      <div className={styles.statsGrid}>
        <StatCard
          icon="📂"
          label="Total de categorias"
          value={loading ? '...' : categories.length}
          color="var(--primary)"
          onClick={() => navigate('/categories')}
        />
        <StatCard
          icon="✅"
          label="Categorias ativas"
          value={loading ? '...' : activeCategories}
          color="var(--success)"
          onClick={() => navigate('/categories')}
        />
        <StatCard
          icon="🖼️"
          label="Atividades cadastradas"
          value={loading ? '...' : totalActs}
          color="var(--info)"
        />
        <StatCard
          icon="⏸️"
          label="Categorias inativas"
          value={loading ? '...' : categories.length - activeCategories}
          color="var(--warning)"
        />
      </div>

      {/* atalhos rápidos */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Ações rápidas</h2>
        <div className={styles.quickActions}>
          <button
            className={styles.actionBtn}
            onClick={() => navigate('/categories')}
          >
            <span className={styles.actionIcon}>📂</span>
            <span className={styles.actionLabel}>Gerenciar categorias</span>
            <span className={styles.actionArrow}>→</span>
          </button>
          <button
            className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
            onClick={() => navigate('/categories')}
          >
            <span className={styles.actionIcon}>➕</span>
            <span className={styles.actionLabel}>Adicionar atividade</span>
            <span className={styles.actionArrow}>→</span>
          </button>
        </div>
      </div>

      {/* lista resumida de categorias */}
      {!loading && categories.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Categorias recentes</h2>
          <div className={styles.catList}>
            {categories.slice(0, 5).map(cat => (
              <div key={cat.id} className={styles.catRow}>
                {/* cor e nome da categoria */}
                <div className={styles.catColor} style={{ background: cat.color || '#6C63FF' }} />
                <span className={styles.catIcon}>{cat.icon || '📂'}</span>
                <span className={styles.catName}>{cat.name}</span>
                {/* badge de ativo/inativo */}
                <span className={`${styles.badge} ${cat.active ? styles.badgeActive : styles.badgeInactive}`}>
                  {cat.active ? 'Ativo' : 'Inativo'}
                </span>
                {/* contador de atividades */}
                <span className={styles.catCount}>
                  🖼️ {cat.activity_count || 0}
                </span>
                {/* botão de ir para atividades */}
                <button
                  className={styles.catGoBtn}
                  onClick={() => navigate(`/categories/${cat.id}/activities`)}
                >
                  Ver atividades →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* estado vazio */}
      {!loading && categories.length === 0 && (
        <div className={styles.empty}>
          <span>📭</span>
          <p>Nenhuma categoria cadastrada ainda.</p>
          <button className={styles.emptyBtn} onClick={() => navigate('/categories')}>
            Criar primeira categoria →
          </button>
        </div>
      )}
    </div>
  );
}

// card de métrica reutilizável
function StatCard({ icon, label, value, color, onClick }) {
  return (
    <div
      className={`${styles.statCard} ${onClick ? styles.statCardClickable : ''}`}
      onClick={onClick}
    >
      <div className={styles.statIcon} style={{ background: `${color}20`, color }}>
        {icon}
      </div>
      <div>
        <div className={styles.statValue}>{value}</div>
        <div className={styles.statLabel}>{label}</div>
      </div>
    </div>
  );
}

export default DashboardPage;
