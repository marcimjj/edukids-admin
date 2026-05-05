// pages/ActivitiesPage.jsx — lista e gerencia atividades de uma categoria
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getCategories, getActivities,
  deleteActivity, toggleActivity
} from '../services/api';
import styles from './ActivitiesPage.module.css';

// tipos de interação disponíveis (decididos por atividade)
export const INTERACTION_TYPES = [
  { id: 'tap_text',    label: 'Imagem + opções de texto',   icon: '🖼️+📝' },
  { id: 'tap_image',   label: 'Imagem + opções em imagem',  icon: '🖼️+🖼️' },
  { id: 'type_answer', label: 'Imagem + digitar resposta',  icon: '🖼️+⌨️' },
  { id: 'true_false',  label: 'Imagem + Verdadeiro/Falso',  icon: '🖼️+✅' },
  { id: 'order',       label: 'Ordenar itens',              icon: '🔢' },
];

function ActivitiesPage() {
  const { categoryId } = useParams(); // ID da categoria da URL
  const navigate = useNavigate();

  const [category,   setCategory]   = useState(null);   // dados da categoria
  const [activities, setActivities] = useState([]);      // lista de atividades
  const [loading,    setLoading]    = useState(true);
  const [deleteId,   setDeleteId]   = useState(null);    // confirmação de delete
  const [filter,     setFilter]     = useState('all');   // filtro: all | active | inactive

  // carrega categoria e atividades
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [catsRes, actsRes] = await Promise.all([
          getCategories(),
          getActivities(categoryId),
        ]);
        // encontra a categoria pelo ID
        const cat = catsRes.data.find(c => String(c.id) === String(categoryId));
        setCategory(cat);
        setActivities(actsRes.data);
      } catch (e) {
        console.error('Erro ao carregar atividades:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [categoryId]);

  // ativa/desativa uma atividade
  const handleToggle = async (act) => {
    try {
      await toggleActivity(act.id, !act.active);
      setActivities(prev =>
        prev.map(a => a.id === act.id ? { ...a, active: !a.active } : a)
      );
    } catch (e) {
      alert('Erro ao alterar status');
    }
  };

  // deleta atividade
  const handleDelete = async (id) => {
    try {
      await deleteActivity(id);
      setActivities(prev => prev.filter(a => a.id !== id));
      setDeleteId(null);
    } catch (e) {
      alert('Erro ao deletar');
    }
  };

  // filtra atividades pelo filtro selecionado
  const filtered = activities.filter(a => {
    if (filter === 'active')   return a.active;
    if (filter === 'inactive') return !a.active;
    return true;
  });

  // encontra label do tipo de interação
  const getInteractionLabel = (type) =>
    INTERACTION_TYPES.find(t => t.id === type)?.label || type || '—';

  return (
    <div className={styles.page}>
      {/* breadcrumb */}
      <div className={styles.breadcrumb}>
        <button onClick={() => navigate('/categories')} className={styles.breadLink}>
          Categorias
        </button>
        <span className={styles.breadSep}>›</span>
        <span>{category?.name || 'Carregando...'}</span>
      </div>

      {/* header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          {category && (
            <div className={styles.catChip} style={{ background: category.color }}>
              {category.icon}
            </div>
          )}
          <div>
            <h1 className={styles.pageTitle}>{category?.name || '...'}</h1>
            <p className={styles.pageSub}>{activities.length} atividades cadastradas</p>
          </div>
        </div>
        <button
          className={styles.btnPrimary}
          onClick={() => navigate(`/categories/${categoryId}/activities/new`)}
        >
          + Nova atividade
        </button>
      </div>

      {/* filtros */}
      <div className={styles.filters}>
        {['all','active','inactive'].map(f => (
          <button
            key={f}
            className={`${styles.filterBtn} ${filter === f ? styles.filterActive : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'Todas' : f === 'active' ? '✅ Ativas' : '⏸ Inativas'}
          </button>
        ))}
      </div>

      {/* lista de atividades */}
      {loading ? (
        <div className={styles.loadingRow}><span className="spinner" /> Carregando...</div>
      ) : filtered.length === 0 ? (
        <div className={styles.empty}>
          <span>🖼️</span>
          <p>Nenhuma atividade {filter !== 'all' ? 'com esse filtro' : 'cadastrada ainda'}.</p>
          {filter === 'all' && (
            <button
              className={styles.btnPrimary}
              onClick={() => navigate(`/categories/${categoryId}/activities/new`)}
            >
              Criar primeira atividade
            </button>
          )}
        </div>
      ) : (
        <div className={styles.actList}>
          {filtered.map((act, idx) => (
            <div key={act.id} className={`${styles.actCard} ${!act.active ? styles.actInactive : ''}`}>
              {/* thumbnail da imagem */}
              <div className={styles.actThumb}>
                {act.image_url ? (
                  <img src={act.image_url} alt={act.title} className={styles.actImg} />
                ) : (
                  <div className={styles.actNoImg}>🖼️</div>
                )}
                {/* número da atividade */}
                <span className={styles.actIndex}>{idx + 1}</span>
              </div>

              {/* info da atividade */}
              <div className={styles.actInfo}>
                <h3 className={styles.actTitle}>{act.title || 'Sem título'}</h3>
                {act.instruction && (
                  <p className={styles.actInstruction}>{act.instruction}</p>
                )}
                <div className={styles.actMeta}>
                  <span className={styles.metaChip}>
                    {INTERACTION_TYPES.find(t => t.id === act.interaction_type)?.icon || '❓'}
                    {' '}{getInteractionLabel(act.interaction_type)}
                  </span>
                  {act.options_count > 0 && (
                    <span className={styles.metaChip}>
                      📋 {act.options_count} opções
                    </span>
                  )}
                  <span className={`${styles.metaChip} ${act.active ? styles.chipActive : styles.chipInactive}`}>
                    {act.active ? '● Ativa' : '○ Inativa'}
                  </span>
                </div>
              </div>

              {/* ações */}
              <div className={styles.actActions}>
                <button
                  className={styles.actBtn}
                  onClick={() => navigate(`/activities/${act.id}/edit`)}
                  title="Editar"
                >
                  ✏️
                </button>
                <button
                  className={`${styles.actBtn} ${act.active ? styles.actBtnWarn : styles.actBtnSuccess}`}
                  onClick={() => handleToggle(act)}
                  title={act.active ? 'Pausar' : 'Ativar'}
                >
                  {act.active ? '⏸' : '▶'}
                </button>
                <button
                  className={`${styles.actBtn} ${styles.actBtnDanger}`}
                  onClick={() => setDeleteId(act.id)}
                  title="Deletar"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* confirmação de delete */}
      {deleteId && (
        <div className={styles.overlay} onClick={() => setDeleteId(null)}>
          <div className={styles.confirmModal} onClick={e => e.stopPropagation()}>
            <span>⚠️</span>
            <h3>Deletar atividade?</h3>
            <p>Esta ação não pode ser desfeita.</p>
            <div className={styles.confirmActions}>
              <button className={styles.btnSecondary} onClick={() => setDeleteId(null)}>Cancelar</button>
              <button className={styles.btnDanger} onClick={() => handleDelete(deleteId)}>Deletar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ActivitiesPage;
