import { Link } from 'react-router-dom';

export default function PurchaseFailed() {
  return <section className="container content-section"><h1>No hay un pedido confirmado</h1><p>El servidor no confirmó el registro del pedido. No se realizó ningún cobro.</p><Link to="/confirmar-pedido" className="btn-submit">Volver a confirmar el pedido</Link></section>;
}
