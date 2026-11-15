import { Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import FilmsPage from './pages/FilmsPage.jsx';
import FilmPage from './pages/FilmPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicOnlyRoute from './components/PublicOnlyRoute.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<FilmsPage view="all" />} />
          <Route path="/my-reviews" element={<FilmsPage view="mine" />} />
          <Route path="/films/:id" element={<FilmPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
