import { useState } from 'react';
import OfferBadge from './OfferBadge';
import { apiAddCartItem } from '../api';
import { getSession } from '../storage';

export default function ProductCard({ producto }) {
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const isLoggedIn = Boolean(getSession());

  const addToCart = async () => {
    setAdding(true);
    setError('');
    setMessage('');
    try {
      await apiAddCartItem(producto.id);
      setMessage('Producto agregado al carrito.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="card product-card">
      <div className="card-img-wrapper">
        <img src={producto.src} alt={producto.nombre} />
      </div>
      <div>
        <OfferBadge product={producto} />
        <h3>{producto.nombre}</h3>
        <p>${producto.precio.toLocaleString('es-CL')}</p>
      </div>
      {isLoggedIn
        ? (
          <button className="btn-add" type="button" disabled={adding} onClick={addToCart}>
            <svg className="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" /></svg>
            {adding ? 'Agregando…' : 'Agregar al carrito'}
          </button>
        )
        : <a className="btn-add" href="#/login">Inicia sesión para comprar</a>}
      {message && <small role="status">{message}</small>}
      {error && <small className="error-msg" role="alert">{error}</small>
    </article>
  );
}