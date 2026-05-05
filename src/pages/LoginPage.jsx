// pages/LoginPage.jsx — tela de login do painel admin
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../hooks/useAdmin';
import styles from './LoginPage.module.css';

function LoginPage() {
  const navigate = useNavigate();
  const { login, loading, error, isAuthenticated } = useAdmin();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false); // toggle visibilidade senha

  // se já autenticado, vai para o dashboard
  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated]);

  // submete o formulário de login
  const handleSubmit = async (e) => {
    e.preventDefault(); // previne reload da página
    if (!email || !password) return;
    const ok = await login(email, password);
    if (ok) navigate('/');
  };

  return (
    <div className={styles.container}>
      {/* painel esquerdo com branding */}
      <div className={styles.branding}>
        <div className={styles.brandContent}>
          <span className={styles.brandIcon}>🎓</span>
          <h1 className={styles.brandTitle}>EduKids</h1>
          <p className={styles.brandSub}>Painel Administrativo</p>
          <div className={styles.brandFeatures}>
            <div className={styles.feature}>
              <span>📂</span>
              <span>Gerencie categorias de jogos</span>
            </div>
            <div className={styles.feature}>
              <span>🖼️</span>
              <span>Envie atividades em imagem</span>
            </div>
            <div className={styles.feature}>
              <span>⚙️</span>
              <span>Configure opções de resposta</span>
            </div>
            <div className={styles.feature}>
              <span>📊</span>
              <span>Acompanhe o engajamento</span>
            </div>
          </div>
        </div>
      </div>

      {/* formulário de login */}
      <div className={styles.formSide}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <h2 className={styles.formTitle}>Entrar no console</h2>
          <p className={styles.formSub}>Acesso exclusivo para administradores</p>

          {/* campo de email */}
          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input
              type="email"
              placeholder="admin@edukids.com.br"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {/* campo de senha com toggle de visibilidade */}
          <div className={styles.field}>
            <label className={styles.label}>Senha</label>
            <div className={styles.passwordWrap}>
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPass(s => !s)}
                tabIndex={-1}
              >
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {/* mensagem de erro */}
          {error && (
            <div className={styles.errorMsg}>
              ⚠️ {error}
            </div>
          )}

          {/* botão de submit */}
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading || !email || !password}
          >
            {loading ? <span className="spinner" /> : 'Entrar →'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
