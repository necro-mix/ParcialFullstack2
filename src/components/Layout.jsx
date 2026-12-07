import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { getSession, getUserByEmail, logoutUser } from '../storage';
import { apiGetCart } from '../api';

const Icon = ({ name }) => {
  const icons = {
    cart: 'M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z',
    plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  };
  return <svg className="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>;
};

export default function Layout({ children }) {
  const navigate = useNavigate();
  const [session, setSession] = useState(getSession());
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const syncSessionState = () => {
      setSession(getSession());
    };

    const syncCartCount = async () => {
      const token = localStorage.getItem('apiAccessToken');
      if (!token) {
        setCartCount(0);
        return;
      }
      try {
        const cart = await apiGetCart();
        const count = cart.items.reduce((acc, item) => acc + item.cantidad, 0);
        setCartCount(count);
      } catch {
        setCartCount(0);
      }
    };

    const onStorage = () => {
      syncSessionState();
      syncCartCount();
    };
    const onSessionChange = () => {
      syncSessionState();
      syncCartCount();
    };
    const onUsersChange = () => syncSessionState();
    const onCartChange = () => syncCartCount();

    syncCartCount();

    window.addEventListener('storage', onStorage);
    window.addEventListener('sessionchange', onSessionChange);
    window.addEventListener('userschange', onUsersChange);
    window.addEventListener('cartchange', onCartChange);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('sessionchange', onSessionChange);
      window.removeEventListener('userschange', onUsersChange);
      window.removeEventListener('cartchange', onCartChange);
    };
  }, []);

  const handleLogout = async () => {
    logoutUser();
    setSession(null);
    setCartCount(0);
    await navigate('/');
  };

  const role = getUserByEmail(session?.correo)?.rol;
  const canAccessAdmin = role === 'admin' || role === 'moderador';

  return (
    <div className="app-shell">
      <div className="top-announcement">
        <div className="top-announcement-item">
          <Icon name="cart" />
          <span>Farmacia de Raza: salud y bienestar cerca de ti.</span>
        </div>
      </div>
      <header className="navbar">
        <Link to="/" className="logo-container" aria-label="Farmacia de Raza, inicio">
          <div className="logo-badge"><Icon name="plus" /></div>
          <div className="logo"><h2>FarmaciaDeRaza</h2></div>
        </Link>
        <nav className="nav-links" aria-label="Navegación principal">
          <NavLink to="/" end>Inicio</NavLink>
          <NavLink to="/nosotros">Nosotros</NavLink>
          <NavLink to="/blogs">Salud y artículos</NavLink>
          <NavLink to="/contacto">Contacto</NavLink>
          {!session && <NavLink to="/login">Iniciar Sesión</NavLink>}
          {!session && <NavLink to="/registro">Crear Cuenta</NavLink>}
          {session && <NavLink to="/historial">Mis pedidos</NavLink>}
          {canAccessAdmin && <NavLink to="/admin" className="admin-link">Panel de administración</NavLink>}
          {session && <button id="nav-logout" type="button" onClick={handleLogout}>Cerrar Sesión</button>}
        </nav>
        {session
          ? <Link to="/carrito" className="cart-status" aria-label="Ver carrito"><Icon name="cart" /><span>Carrito</span></Link>
          : <div className="cart-status"><Icon name="cart" /><span>Inicia sesión para ver el carrito</span></div>}
      </header>
      <main>{children}</main>
      <footer>
        <div className="footer-inner">
          <div className="footer-brand">
            <h3>Farmacia de Raza</h3>
            <p>Red de farmacias comprometida con el acceso oportuno a medicamentos y productos de salud de alta calidad.</p>
          </div>
          <div className="footer-col">
            <h5>Navegación</h5>
            <ul><li><Link to="/">Inicio</Link></li><li><Link to="/productos">Catálogo Completo</Link></li><li><Link to="/nosotros">Nuestra Historia</Link></li><li><Link to="/blogs">Artículos Médicos</Link></li></ul>
          </div>
          <div className="footer-col">
            <h5>Atención al Cliente</h5>
            <ul><li><Link to="/contacto">Centro de Ayuda</Link></li><li><Link to="/login">Acceso Clientes</Link></li><li><Link to="/registro">Registro de Usuarios</Link></li></ul>
          </div>
          <div className="footer-col">
            <h5>Aspectos legales y calidad</h5>
            <ul><li><Link to="/">Términos y Condiciones</Link></li><li><Link to="/">Política de Privacidad</Link></li><li><Link to="/">Resolución Sanitaria</Link></li></ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Farmacia de Raza. Todos los derechos reservados.</p>
          <p>Plataforma de Producción v3.0.0</p>
        </div>
      </footer>
    </div>
  );
}