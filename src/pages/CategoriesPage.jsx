// pages/CategoriesPage.jsx — gestão completa de categorias de jogos
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCategories, createCategory, updateCategory,
  deleteCategory, toggleCategory
} from '../services/api';
import styles from './CategoriesPage.module.css';

// cores predefinidas para as categorias (igual ao app das crianças)
const PRESET_COLORS = [
  '#A78BFA','#6BCB77','#F4845F','#60B4F6',
  '#FBBF24','#F472B6','#34D399','#FB923C',
];

// ícones sugeridos para as categorias
const PRESET_ICONS = [
  '🧩','🔢','📖','🎨','🤖','🌍','🐕','🦄',
  '🏆','🌸','⭐','🎯','🔬','🎵','✏️','🌈',
];

// formulário vazio padrão
const EMPTY_FORM = {
  name:        '',
  description: '',
  icon:        '🧩',
  color:       '#A78BFA',
  challenges:  0,
  active:      true,
  order_index: 0,
};

function CategoriesPage() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);  // lista de categorias
  const [loading,    setLoading]    = useState(true);
  const [showModal,  setShowModal]  = useState(false); // exibe modal de form
  const [editItem,   setEditItem]   = useState(null);  // item sendo editado (null = novo)
  const [form,       setForm]       = useState(EMPTY_FORM);
  const [saving,     setSaving]     = useState(false);
  const [deleteId,   setDeleteId]   = useState(null); // confirmação de delete

  // carrega as categorias ao montar
  useEffect(() => { loadCategories(); }, []);

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await getCategories();
      setCategories(res.data);
    } catch (e) {
      console.error('Erro ao carregar categorias:', e);
    } finally {
      setLoading(false);
    }
  }

  // abre o modal para criar nova categoria
  const openCreate = () => {
    setEditItem(null);
    setForm({ ...EMPTY_FORM, order_index: categories.length });
    setShowModal(true);
  };

  // abre o modal para editar categoria existente
  const openEdit = (cat) => {
    setEditItem(cat);
    setForm({
      name:        cat.name,
      description: cat.description || '',
      icon:        cat.icon || '🧩',
      color:       cat.color || '#A78BFA',
      challenges:  cat.challenges || 0,
      active:      cat.active,
      order_index: cat.order_index || 0,
    });
    setShowModal(true);
  };

  // atualiza campo do formulário
  const handleChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
  };

  // salva (cria ou atualiza)
  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editItem) {
        await updateCategory(editItem.id, form); // atualiza existente
      } else {
        await createCategory(form);              // cria novo
      }
      setShowModal(false);
      await loadCategories(); // recarrega lista
    } catch (e) {
      alert('Erro ao salvar: ' + (e.response?.data?.error || e.message));
    } finally {
      setSaving(false);
    }
  };

  // ativa/desativa categoria
  const handleToggle = async (cat) => {
    try {
      await toggleCategory(cat.id, !cat.active);
      setCategories(prev =>
        prev.map(c => c.id === cat.id ? { ...c, active: !c.active } : c)
      );
    } catch (e) {
      alert('Erro ao alterar status');
    }
  };

  // confirma e deleta categoria
  const handleDelete = async (id) => {
    try {
      await deleteCategory(id);
      setCategories(prev => prev.filter(c => c.id !== id));
      setDeleteId(null);
    } catch (e) {
      alert('Erro ao deletar: ' + (e.response?.data?.error || e.message));
    }
  };

  return (
    <div className={styles.page}>
      {/* header da página */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Categorias</h1>
          <p className={styles.pageSub}>{categories.length} categorias cadastradas</p>
        </div>
        <button className={styles.btnPrimary} onClick={openCreate}>
          + Nova categoria
        </button>
      </div>

      {/* lista de categorias */}
      {loading ? (
        <div className={styles.loadingRow}><span className="spinner" /> Carregando...</div>
      ) : categories.length === 0 ? (
        <div className={styles.empty}>
          <span>📭</span>
          <p>Nenhuma categoria ainda.</p>
          <button className={styles.btnPrimary} onClick={openCreate}>Criar primeira</button>
        </div>
      ) : (
        <div className={styles.grid}>
          {categories.map(cat => (
            <div key={cat.id} className={`${styles.card} ${!cat.active ? styles.cardInactive : ''}`}>
              {/* preview de cor + ícone */}
              <div className={styles.cardHeader} style={{ background: cat.color || '#A78BFA' }}>
                <span className={styles.cardIcon}>{cat.icon || '📂'}</span>
                {/* badge ativo/inativo */}
                <span className={`${styles.badge} ${cat.active ? styles.badgeOn : styles.badgeOff}`}>
                  {cat.active ? '● Ativo' : '○ Inativo'}
                </span>
              </div>

              {/* conteúdo do card */}
              <div className={styles.cardBody}>
                <h3 className={styles.cardName}>{cat.name}</h3>
                {cat.description && (
                  <p className={styles.cardDesc}>{cat.description}</p>
                )}
                <div className={styles.cardStats}>
                  <span>🖼️ {cat.activity_count || 0} atividades</span>
                  <span>🎓 {cat.challenges || 0} desafios</span>
                </div>
              </div>

              {/* ações do card */}
              <div className={styles.cardActions}>
                <button
                  className={styles.actionBtn}
                  onClick={() => navigate(`/categories/${cat.id}/activities`)}
                >
                  🖼️ Atividades
                </button>
                <button className={styles.actionBtn} onClick={() => openEdit(cat)}>
                  ✏️ Editar
                </button>
                <button
                  className={`${styles.actionBtn} ${cat.active ? styles.actionWarn : styles.actionSuccess}`}
                  onClick={() => handleToggle(cat)}
                >
                  {cat.active ? '⏸ Pausar' : '▶ Ativar'}
                </button>
                <button
                  className={`${styles.actionBtn} ${styles.actionDanger}`}
                  onClick={() => setDeleteId(cat.id)}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* modal de criação/edição */}
      {showModal && (
        <div className={styles.overlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>
              {editItem ? 'Editar categoria' : 'Nova categoria'}
            </h2>

            {/* nome */}
            <div className={styles.field}>
              <label className={styles.label}>Nome *</label>
              <input
                placeholder="Ex: Lógica"
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                autoFocus
              />
            </div>

            {/* descrição */}
            <div className={styles.field}>
              <label className={styles.label}>Descrição</label>
              <textarea
                rows={2}
                placeholder="Breve descrição da categoria..."
                value={form.description}
                onChange={e => handleChange('description', e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* ícone — grid de emojis */}
            <div className={styles.field}>
              <label className={styles.label}>Ícone</label>
              <div className={styles.iconGrid}>
                {PRESET_ICONS.map(ic => (
                  <button
                    key={ic}
                    className={`${styles.iconBtn} ${form.icon === ic ? styles.iconSelected : ''}`}
                    onClick={() => handleChange('icon', ic)}
                    type="button"
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            {/* cor */}
            <div className={styles.field}>
              <label className={styles.label}>Cor</label>
              <div className={styles.colorRow}>
                {PRESET_COLORS.map(c => (
                  <button
                    key={c}
                    className={`${styles.colorBtn} ${form.color === c ? styles.colorSelected : ''}`}
                    style={{ background: c }}
                    onClick={() => handleChange('color', c)}
                    type="button"
                  />
                ))}
                {/* input de cor customizada */}
                <input
                  type="color"
                  value={form.color}
                  onChange={e => handleChange('color', e.target.value)}
                  className={styles.colorPicker}
                  title="Cor personalizada"
                />
              </div>
            </div>

            {/* linha: desafios + ordem */}
            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label className={styles.label}>Nº de desafios</label>
                <input
                  type="number"
                  min={0}
                  value={form.challenges}
                  onChange={e => handleChange('challenges', parseInt(e.target.value) || 0)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Ordem de exibição</label>
                <input
                  type="number"
                  min={0}
                  value={form.order_index}
                  onChange={e => handleChange('order_index', parseInt(e.target.value) || 0)}
                />
              </div>
            </div>

            {/* toggle ativo */}
            <div className={styles.toggleRow}>
              <span className={styles.label}>Categoria ativa</span>
              <button
                type="button"
                className={`${styles.toggle} ${form.active ? styles.toggleOn : ''}`}
                onClick={() => handleChange('active', !form.active)}
              >
                <span className={styles.toggleThumb} />
              </button>
            </div>

            {/* botões */}
            <div className={styles.modalActions}>
              <button className={styles.btnSecondary} onClick={() => setShowModal(false)}>
                Cancelar
              </button>
              <button
                className={styles.btnPrimary}
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
              >
                {saving ? <span className="spinner" /> : editItem ? 'Salvar alterações' : 'Criar categoria'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* modal de confirmação de delete */}
      {deleteId && (
        <div className={styles.overlay} onClick={() => setDeleteId(null)}>
          <div className={styles.confirmModal} onClick={e => e.stopPropagation()}>
            <span className={styles.confirmIcon}>⚠️</span>
            <h3>Confirmar exclusão?</h3>
            <p>Todas as atividades desta categoria também serão removidas.</p>
            <div className={styles.confirmActions}>
              <button className={styles.btnSecondary} onClick={() => setDeleteId(null)}>
                Cancelar
              </button>
              <button
                className={styles.btnDanger}
                onClick={() => handleDelete(deleteId)}
              >
                Sim, deletar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoriesPage;
