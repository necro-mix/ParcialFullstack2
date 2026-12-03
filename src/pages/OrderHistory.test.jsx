import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import OrderHistory from './OrderHistory';

beforeEach(() => {
  localStorage.setItem('apiAccessToken', 'access-token');
  localStorage.setItem('sesionActiva', JSON.stringify({
    correo: 'persona@duoc.cl',
    rol: 'usuario',
    estado: 'activo',
  }));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => [{
      id: 42,
      status: 'pendiente',
      total: '2490.00',
      created_at: '2026-12-03T12:00:00Z',
      items: [{
        id: 1,
        product: 7,
        product_name: 'Producto de prueba',
        unit_price: '2490.00',
        quantity: 1,
        line_total: '2490.00',
      }],
    }],
  }));
});

describe('Historial de pedidos', () => {
  it('muestra los pedidos de la cuenta autenticada', async () => {
    render(<MemoryRouter><OrderHistory /></MemoryRouter>);

    expect(await screen.findByRole('heading', { name: 'Pedido #42' })).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveTextContent('Producto de prueba');
    expect(screen.getByText('Estado: pendiente')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/orders\/$/),
      expect.objectContaining({ method: 'GET' }),
    );
  });
});
