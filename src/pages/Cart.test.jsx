import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Cart from './Cart';

const apiCart = {
  items: [{
    id: 7,
    product: { id: 1, name: 'Producto', price: '12.50', image: '/media/producto.png', category: 'Salud', is_offer: false },
    quantity: 2,
    line_total: '25.00',
  }],
  total: '25.00',
};

beforeEach(() => {
  localStorage.setItem('apiAccessToken', 'access-token');
  localStorage.setItem('sesionActiva', JSON.stringify({ correo: 'persona@duoc.cl', rol: 'usuario' }));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => apiCart,
  }));
});

describe('Cart conectado a la API', () => {
  it('muestra el contenido y el total calculados por el servidor', async () => {
    render(<MemoryRouter><Cart /></MemoryRouter>);

    expect(await screen.findAllByText('Producto')).toHaveLength(2);
    expect(screen.getByText('$25')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /continuar con el pedido/i })).toHaveAttribute('href', '/confirmar-pedido');
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/cart\/$/),
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('muestra errores de autorización del servidor', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({ detail: 'Permiso ver-carrito requerido.' }),
    });
    render(<MemoryRouter><Cart /></MemoryRouter>);

    expect(await screen.findByRole('alert')).toHaveTextContent('Permiso ver-carrito requerido.');
  });
});
