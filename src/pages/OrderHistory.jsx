import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGetOrders } from '../api';
import { getSession } from '../storage';

const formatPrice = (price) => `$${Number(price).toLocaleString('es-CL')}`;

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(Boolean(getSession()));
  const [error, setError] = useState('');

  const refreshOrders = useCallback(async () => {
    setError('');
    try {
      setOrders(await apiGetOrders());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getSession()) return undefined;
    refreshOrders();
    window.addEventListener('orderschange', refreshOrders);
    return () => window.removeEventListener('orderschange', refreshOrders);
  }, [refreshOrders]);

  if (!getSession()) {
    return (
      <section className="container content-section">
        <h1>Historial de pedidos</h1>
        <p>Inicia sesión para consultar tus pedidos.</p>
        <Link to="/login" className="btn-submit">Iniciar sesión</Link>
      </section>
    );
  }

  return (
    <section className="container content-section">
      <h1>Historial de pedidos</h1>
      {error && <p className="error-msg" role="alert">{error}</p>}
      {loading && <p role="status">Cargando pedidos…</p>}
      {!loading && !error && orders.length === 0 && <p className="empty-state">Todavía no tienes pedidos.</p>}
      {!error && orders.map((order) => (
        <article className="card mb-3 p-3" key={order.id}>
          <h2>Pedido #{order.id}</h2>
          <p>Estado: {order.status}</p>
          {order.createdAt && <p>Fecha: {new Date(order.createdAt).toLocaleString('es-CL')}</p>}
          <ul>
            {order.items.map((item) => (
              <li key={item.id}>{item.productName} — {item.quantity} × {formatPrice(item.unitPrice)} ({formatPrice(item.lineTotal)})</li>
            ))}
          </ul>
          <p><strong>Total: {formatPrice(order.total)}</strong></p>
        </article>
      ))}
    </section>
  );
}
