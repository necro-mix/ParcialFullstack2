import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiCheckoutOrder } from '../api';
import { getSession } from '../storage';

export default function Checkout() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submitOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const order = await apiCheckoutOrder();
      navigate('/compra-exitosa', { state: { order } });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  if (!getSession()) {
    return (
      <section className="container content-section">
        <h1>Inicia sesión para continuar</h1>
        <Link to="/login" className="btn-submit">Iniciar sesión</Link>
      </section>
    );
  }

  return (
    <section className="container content-section">
      <h1>Confirmar pedido</h1>
      <p>Al confirmar, el servidor registrará un pedido pendiente y vaciará el carrito. Esta operación no procesa pagos ni registra datos de despacho.</p>
      {error && <p className="error-msg" role="alert">{error}</p>}
      <div className="tabla-acciones">
        <button className="btn-submit" type="button" disabled={loading} onClick={submitOrder}>
          {loading ? 'Registrando pedido…' : 'Confirmar pedido'}
        </button>
        <Link to="/carrito">Volver al carrito</Link>
      </div>
    </section>
  );
}
