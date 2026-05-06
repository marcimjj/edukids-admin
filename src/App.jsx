// App.jsx — rotas do painel admin EduKids
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminProvider, useAdmin } from './hooks/useAdmin.jsx';

// páginas
import LoginPage      from './pages/LoginPage';
import DashboardPage  from './pages/DashboardPage';
import CategoriesPage from './pages/CategoriesPage';
import ActivitiesPage from './pages/ActivitiesPage';
import ActivityFormPage from './pages/ActivityFormPage';

// layout com sidebar
import AdminLayout from './components/AdminLayout';

// rota protegida — redireciona para login se não autenticado
function PrivateRoute({ children }) {
  const { isAuthenticated } = useAdmin();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* login público */}
      <Route path="/login" element={<LoginPage />} />

      {/* rotas protegidas com layout da sidebar */}
      <Route path="/" element={
        <PrivateRoute>
          <AdminLayout />
        </PrivateRoute>
      }>
        {/* dashboard — índice */}
        <Route index element={<DashboardPage />} />

        {/* gestão de categorias */}
        <Route path="categories" element={<CategoriesPage />} />

        {/* lista de atividades de uma categoria */}
        <Route path="categories/:categoryId/activities" element={<ActivitiesPage />} />

        {/* formulário de nova atividade */}
        <Route path="categories/:categoryId/activities/new" element={<ActivityFormPage />} />

        {/* formulário de edição de atividade */}
        <Route path="activities/:activityId/edit" element={<ActivityFormPage />} />
      </Route>

      {/* redireciona qualquer rota desconhecida */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    // AdminProvider fornece autenticação para toda a árvore
    <AdminProvider>
      <AppRoutes />
    </AdminProvider>
  );
}

export default App;
