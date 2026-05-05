// pages/ActivityFormPage.jsx — formulário de criação/edição de atividade
// suporte a upload de imagem JPG/PNG via Cloudinary
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getActivities, createActivity, updateActivity,
  uploadImage, getOptions, createOption, updateOption, deleteOption,
  getCategories
} from '../services/api';
import { INTERACTION_TYPES } from './ActivitiesPage';
import styles from './ActivityFormPage.module.css';

function ActivityFormPage() {
  const { categoryId, activityId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null); // referência ao input de arquivo oculto
  const isEdit = !!activityId;       // true se for edição

  // dados do formulário da atividade
  const [form, setForm] = useState({
    title:            '',
    instruction:      '',      // texto da instrução para a criança
    image_url:        '',      // URL da imagem no Cloudinary
    interaction_type: 'tap_text', // tipo de interação padrão
    active:           true,
    difficulty:       1,       // nível 1-3
    order_index:      0,
  });

  // opções de resposta da atividade
  const [options, setOptions] = useState([
    { text: '', image_url: '', is_correct: true,  order_index: 0 },
    { text: '', image_url: '', is_correct: false, order_index: 1 },
    { text: '', image_url: '', is_correct: false, order_index: 2 },
    { text: '', image_url: '', is_correct: false, order_index: 3 },
  ]);

  const [uploading,  setUploading]  = useState(false); // upload em andamento
  const [uploadProg, setUploadProg] = useState(0);     // progresso do upload (0-100)
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState('');
  const [preview,    setPreview]    = useState('');    // preview local da imagem

  // carrega dados se for edição
  useEffect(() => {
    if (isEdit) {
      loadActivity();
    }
  }, [activityId]);

  async function loadActivity() {
    try {
      // busca a atividade pelo ID
      const res = await getActivities(null); // sem filtro de categoria — pega todas
      // busca opções da atividade
      const [optsRes] = await Promise.all([getOptions(activityId)]);
      const act = res.data.find(a => String(a.id) === activityId);
      if (act) {
        setForm({
          title:            act.title || '',
          instruction:      act.instruction || '',
          image_url:        act.image_url || '',
          interaction_type: act.interaction_type || 'tap_text',
          active:           act.active,
          difficulty:       act.difficulty || 1,
          order_index:      act.order_index || 0,
        });
        setPreview(act.image_url || '');
      }
      if (optsRes.data?.length > 0) {
        setOptions(optsRes.data);
      }
    } catch (e) {
      console.error('Erro ao carregar atividade:', e);
    }
  }

  // atualiza campo do formulário principal
  const handleChange = (field, value) => setForm(f => ({ ...f, [field]: value }));

  // atualiza campo de uma opção de resposta
  const handleOptionChange = (idx, field, value) => {
    setOptions(prev => prev.map((opt, i) => i === idx ? { ...opt, [field]: value } : opt));
  };

  // marca uma opção como correta (desmarca as outras)
  const setCorrect = (idx) => {
    setOptions(prev => prev.map((opt, i) => ({ ...opt, is_correct: i === idx })));
  };

  // adiciona uma nova opção de resposta
  const addOption = () => {
    setOptions(prev => [
      ...prev,
      { text: '', image_url: '', is_correct: false, order_index: prev.length }
    ]);
  };

  // remove uma opção pelo índice
  const removeOption = (idx) => {
    if (options.length <= 2) return; // mínimo de 2 opções
    setOptions(prev => prev.filter((_, i) => i !== idx));
  };

  // trata a seleção de arquivo de imagem
  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // valida tipo de arquivo
    if (!['image/jpeg','image/jpg','image/png'].includes(file.type)) {
      setError('Apenas arquivos JPG e PNG são aceitos');
      return;
    }

    // valida tamanho (máx 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Arquivo muito grande. Máximo: 5MB');
      return;
    }

    setError('');

    // gera preview local imediato (sem aguardar upload)
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);

    // faz upload para o Cloudinary via backend
    setUploading(true);
    setUploadProg(0);
    try {
      // simula progresso (o axios não retorna progresso real aqui)
      const interval = setInterval(() => {
        setUploadProg(p => Math.min(p + 10, 90));
      }, 200);

      const res = await uploadImage(file, 'edukids/activities');

      clearInterval(interval);
      setUploadProg(100);

      const imageUrl = res.data.url; // URL pública do Cloudinary
      setForm(f => ({ ...f, image_url: imageUrl }));
      setPreview(imageUrl); // troca pelo URL definitivo
    } catch (e) {
      setError('Erro no upload: ' + (e.response?.data?.error || e.message));
      setPreview(''); // limpa preview em caso de erro
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProg(0), 1000);
    }
  };

  // salva a atividade completa
  const handleSave = async () => {
    setError('');

    // validações básicas
    if (!form.title.trim()) { setError('Título é obrigatório'); return; }
    if (!form.image_url)    { setError('Faça o upload de uma imagem'); return; }

    // verifica se há ao menos uma opção correta (para tipos com opções)
    const needsOptions = !['type_answer'].includes(form.interaction_type);
    if (needsOptions) {
      const hasCorrect = options.some(o => o.is_correct);
      if (!hasCorrect) { setError('Marque ao menos uma opção correta'); return; }
      const filledOptions = options.filter(o => o.text.trim() || o.image_url);
      if (filledOptions.length < 2) { setError('Preencha ao menos 2 opções'); return; }
    }

    setSaving(true);
    try {
      let savedActId = activityId;

      // payload da atividade
      const payload = {
        ...form,
        category_id: categoryId || form.category_id,
      };

      if (isEdit) {
        await updateActivity(activityId, payload); // atualiza
      } else {
        const res = await createActivity(payload); // cria
        savedActId = res.data.id;
      }

      // salva as opções de resposta (apenas para tipos que usam opções)
      if (needsOptions && savedActId) {
        for (let i = 0; i < options.length; i++) {
          const opt = options[i];
          if (!opt.text.trim() && !opt.image_url) continue; // pula opções vazias
          const optPayload = { ...opt, order_index: i };
          if (opt.id) {
            await updateOption(savedActId, opt.id, optPayload); // atualiza opção existente
          } else {
            await createOption(savedActId, optPayload); // cria nova opção
          }
        }
      }

      // volta para a lista de atividades
      navigate(`/categories/${categoryId || form.category_id}/activities`);
    } catch (e) {
      setError('Erro ao salvar: ' + (e.response?.data?.error || e.message));
    } finally {
      setSaving(false);
    }
  };

  // verifica se o tipo de interação atual usa opções de resposta
  const usesOptions = !['type_answer'].includes(form.interaction_type);
  const usesOptionImages = form.interaction_type === 'tap_image'; // opções também têm imagem

  return (
    <div className={styles.page}>
      {/* breadcrumb */}
      <div className={styles.breadcrumb}>
        <button onClick={() => navigate('/categories')} className={styles.breadLink}>Categorias</button>
        <span>›</span>
        <button onClick={() => navigate(-1)} className={styles.breadLink}>Atividades</button>
        <span>›</span>
        <span>{isEdit ? 'Editar' : 'Nova atividade'}</span>
      </div>

      <h1 className={styles.pageTitle}>{isEdit ? 'Editar atividade' : 'Nova atividade'}</h1>

      <div className={styles.formGrid}>
        {/* coluna esquerda — imagem e configurações */}
        <div className={styles.leftCol}>

          {/* upload de imagem */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>🖼️ Imagem da atividade</h2>

            {/* área de drop/click para upload */}
            <div
              className={`${styles.uploadArea} ${preview ? styles.uploadAreaFilled : ''}`}
              onClick={() => fileInputRef.current?.click()}
            >
              {preview ? (
                // mostra a imagem carregada
                <img src={preview} alt="Preview" className={styles.previewImg} />
              ) : (
                // estado vazio
                <div className={styles.uploadPlaceholder}>
                  <span className={styles.uploadIcon}>📤</span>
                  <p className={styles.uploadText}>Clique para enviar imagem</p>
                  <p className={styles.uploadSub}>JPG ou PNG — máximo 5MB</p>
                </div>
              )}

              {/* barra de progresso de upload */}
              {uploading && (
                <div className={styles.uploadOverlay}>
                  <div className={styles.uploadProgress}>
                    <div className={styles.uploadBar} style={{ width: `${uploadProg}%` }} />
                  </div>
                  <span className={styles.uploadPercent}>{uploadProg}%</span>
                </div>
              )}
            </div>

            {/* input de arquivo oculto */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />

            {/* botão de trocar imagem se já tiver uma */}
            {preview && !uploading && (
              <button
                className={styles.changeImgBtn}
                onClick={() => fileInputRef.current?.click()}
              >
                🔄 Trocar imagem
              </button>
            )}
          </div>

          {/* configurações */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>⚙️ Configurações</h2>

            {/* tipo de interação */}
            <div className={styles.field}>
              <label className={styles.label}>Tipo de interação</label>
              <select
                value={form.interaction_type}
                onChange={e => handleChange('interaction_type', e.target.value)}
              >
                {INTERACTION_TYPES.map(t => (
                  <option key={t.id} value={t.id}>{t.icon} {t.label}</option>
                ))}
              </select>
            </div>

            {/* dificuldade */}
            <div className={styles.field}>
              <label className={styles.label}>Dificuldade</label>
              <div className={styles.diffRow}>
                {[1,2,3].map(d => (
                  <button
                    key={d}
                    type="button"
                    className={`${styles.diffBtn} ${form.difficulty === d ? styles.diffSelected : ''}`}
                    onClick={() => handleChange('difficulty', d)}
                  >
                    {'⭐'.repeat(d)}
                  </button>
                ))}
              </div>
            </div>

            {/* ordem de exibição */}
            <div className={styles.field}>
              <label className={styles.label}>Ordem de exibição</label>
              <input
                type="number"
                min={0}
                value={form.order_index}
                onChange={e => handleChange('order_index', parseInt(e.target.value) || 0)}
              />
            </div>

            {/* ativo/inativo */}
            <div className={styles.toggleRow}>
              <span className={styles.label}>Atividade ativa</span>
              <button
                type="button"
                className={`${styles.toggle} ${form.active ? styles.toggleOn : ''}`}
                onClick={() => handleChange('active', !form.active)}
              >
                <span className={styles.toggleThumb} />
              </button>
            </div>
          </div>
        </div>

        {/* coluna direita — título, instrução e opções */}
        <div className={styles.rightCol}>

          {/* info principal */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>📝 Conteúdo</h2>

            <div className={styles.field}>
              <label className={styles.label}>Título da atividade *</label>
              <input
                placeholder="Ex: Qual vem a seguir?"
                value={form.title}
                onChange={e => handleChange('title', e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Instrução para a criança</label>
              <textarea
                rows={3}
                placeholder="Ex: Olhe a sequência e escolha qual vem depois!"
                value={form.instruction}
                onChange={e => handleChange('instruction', e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>

          {/* opções de resposta */}
          {usesOptions && (
            <div className={styles.card}>
              <div className={styles.cardTitleRow}>
                <h2 className={styles.cardTitle}>📋 Opções de resposta</h2>
                <button type="button" className={styles.addOptionBtn} onClick={addOption}>
                  + Adicionar opção
                </button>
              </div>
              <p className={styles.optionsHint}>
                Marque ✅ na opção correta. Mínimo 2 opções.
              </p>

              <div className={styles.optionsList}>
                {options.map((opt, idx) => (
                  <div
                    key={idx}
                    className={`${styles.optionRow} ${opt.is_correct ? styles.optionCorrect : ''}`}
                  >
                    {/* botão de marcar como correta */}
                    <button
                      type="button"
                      className={`${styles.correctBtn} ${opt.is_correct ? styles.correctBtnOn : ''}`}
                      onClick={() => setCorrect(idx)}
                      title="Marcar como correta"
                    >
                      {opt.is_correct ? '✅' : '⬜'}
                    </button>

                    {/* campo de texto da opção */}
                    <input
                      placeholder={`Opção ${idx + 1}${usesOptionImages ? ' (texto ou deixe vazio)' : ''}`}
                      value={opt.text}
                      onChange={e => handleOptionChange(idx, 'text', e.target.value)}
                      className={styles.optionInput}
                    />

                    {/* campo de imagem da opção (apenas para tap_image) */}
                    {usesOptionImages && (
                      <OptionImageUpload
                        value={opt.image_url}
                        onChange={url => handleOptionChange(idx, 'image_url', url)}
                      />
                    )}

                    {/* botão de remover opção */}
                    <button
                      type="button"
                      className={styles.removeOptBtn}
                      onClick={() => removeOption(idx)}
                      disabled={options.length <= 2}
                      title="Remover opção"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* mensagem de erro */}
          {error && (
            <div className={styles.errorBox}>⚠️ {error}</div>
          )}

          {/* botões de ação */}
          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => navigate(-1)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={handleSave}
              disabled={saving || uploading}
            >
              {saving ? <span className="spinner" /> : isEdit ? '💾 Salvar alterações' : '✅ Criar atividade'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// componente de upload de imagem para opções (tap_image)
function OptionImageUpload({ value, onChange }) {
  const ref = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImage(file, 'edukids/options'); // pasta separada para opções
      onChange(res.data.url);
    } catch (e) {
      alert('Erro no upload da opção');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={styles.optionImgWrap}>
      {value ? (
        <img src={value} alt="opção" className={styles.optionImg} onClick={() => ref.current?.click()} />
      ) : (
        <button
          type="button"
          className={styles.optionImgBtn}
          onClick={() => ref.current?.click()}
          disabled={uploading}
        >
          {uploading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : '📷'}
        </button>
      )}
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/jpg,image/png"
        onChange={handleFile}
        style={{ display: 'none' }}
      />
    </div>
  );
}

export default ActivityFormPage;
