import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { testProducts } from '../test/catalog-fixtures';
import ProductCard from './ProductCard';

describe('ProductCard', () => {
  it('renderiza los datos devueltos por la API', () => {
    render(<ProductCard producto={testProducts[0]} />);

    expect(screen.getByText('Paracetamol 500 mg')).toBeInTheDocument();
    expect(screen.getByText('$1.000')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /inicia sesión para comprar/i })).toHaveAttribute('href', '#/login');
  });

  it('muestra la insignia de oferta recibida desde la API', () => {
    render(<ProductCard producto={testProducts[1]} />);

    expect(screen.getByText('En oferta')).toBeInTheDocument();
  });

  it('no persiste el producto localmente', () => {
    render(<ProductCard producto={testProducts[0]} />);

    expect(localStorage.length).toBe(0);
  });

  it('agrega el producto al carrito remoto para una sesión autenticada', async () => {
    localStorage.setItem('apiAccessToken', 'access-token');
    localStorage.setItem('sesionActiva', JSON.stringify({ correo: 'persona@duoc.cl' }));
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        id: 7,
        product: { id: 1, name: testProducts[0].nombre, price: '1000', image: testProducts[0].src, category: 'Medicamentos', is_offer: false },
        quantity: 1,
        line_total: '1000',
      }),
    }));

    render(<ProductCard producto={testProducts[0]} />);
    await userEvent.click(screen.getByRole('button', { name: /agregar al carrito/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/agregado al carrito/i);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/cart\/items\/$/),
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ product_id: testProducts[0].id, quantity: 1 }) }),
    );
  });
});

afterEach(() => vi.unstubAllGlobals());
