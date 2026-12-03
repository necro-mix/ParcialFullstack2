import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClearCart, apiDeleteCartItem, apiGetCart, apiUpdateCartItem } from '../api';
import { getSession } from '../storage';

const formatPrice = (price) => `$${Number(price).toLocaleString('es-CL')}`;

export default function Cart() {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(Boolean(getSession()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const refreshCart = useCallback(async () => {
    setError('');
    try {
      setCart(await apiGetCart());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getSession()) return undefined;
    refreshCart();
    window.addEventListener('cartchange', refreshCart);
    return () => window.removeEventListener('cartchange', refreshCart);
  }, [refreshCart]);

  const updateQuantity = async (item, quantity) => {
    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setError('La cantidad debe ser un número entero mayor que cero.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await apiUpdateCartItem(item.id, parsedQuantity);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const removeItem = async (item) => {
    setBusy(true);
    setError('');
    try {
      await apiDeleteCartItem(item.id);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const clearCart = async () => {
    setBusy(true);
    setError('');
    try {
      await apiClearCart();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  if (!getSession()) {
    return (
      <section className="container cart-page">
        <h1>Carrito</h1>
        <p>Inicia sesión para consultar tu carrito.</p>
        <Link to="/login" className="btn-submit">Iniciar sesión</Link>
      </section>
    );
  }

  return (
    <section className="container cart-page">
      <div className="section-header"><div className="section-title"><h1>Carrito</h1><p>El total se calcula en el servidor con los precios vigentes.</p></div></div>
      {error && <p className="error-msg" role="alert">{error}</p>}
      {loading && <p role="status">Cargando carrito…</p>}
      {!loading && !error && cart.items.length === 0 && <p className="empty-state">Tu carrito está vacío.</p>}
      {!loading && cart.items.length > 0 && (
        <>
          <div className="table-responsive">
            <table className="usuarios-table">
              <thead><tr><th>Producto</th><th>Precio unitario</th><th>Cantidad</th><th>Subtotal</th><th>Acciones</th></tr></thead>
              <tbody>
                {cart.items.map((item) => (
                  <tr key={`${item.id}-${item.quantity}`}>
                    <td>{item.product.nombre}</td>
                    <td>{formatPrice(item.product.precio)}</td>
                    <td>
                      <label className="visually-hidden" htmlFor={`cart-quantity-${item.id}`}>Cantidad de {item.product.nombre}</label>
                      <input id={`cart-quantity-${item.id}`} type="number" min="1" step="1" defaultValue={item.quantity} disabled={busy} onBlur={(event) => {
                        if (Number(event.target.value) !== item.quantity) updateQuantity(item, event.target.value);
                      }} />
                    </td>
                    <td>{formatPrice(item.lineTotal)}</td>
                    <td><button className="btn-action btn-block" type="button" disabled={busy} onClick={() => removeItem(item)}>Quitar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="cart-total"><strong>Total: {formatPrice(cart.total)}</strong></p>
          <div className="tabla-acciones">
            <button className="btn-action btn-cancel" type="button" disabled={busy} onClick={clearCart}>Vaciar carrito</button>
            <Link to="/confirmar-pedido" className="btn-submit">Continuar con el pedido</Link>
          </div>
        </>
      )}
      {!error && <p><Link to="/productos">Volver al catálogo</Link></p>}
    </section>
  );
}
