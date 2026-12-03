import { Link, useLocation } from 'react-router-dom';

export default function PurchaseSuccess() {
  const { state } = useLocation();
  const order = state?.order;
  if (!order) {
    return <section className="container content-section"><h1>No hay pedidos confirmados</h1><p>Esta página solo confirma un pedido cuando se llega desde una respuesta exitosa del servidor.</p><Link to="/" className="btn-submit">Volver al inicio</Link></section>;
  }
  return (
    <section className="container content-section">
      <h1>Pedido registrado</h1>
      <p>El servidor confirmó el pedido #{order.id} con estado: {order.status}.</p>
      <p>Total registrado: ${Number(order.total).toLocaleString('es-CL')}. No se realizó ningún cobro.</p>
      <Link to="/historial" className="btn-submit">Ver historial de pedidos</Link>
    </section>
  );
}
