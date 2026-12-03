import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  apiAddCartItem,
  apiCheckoutOrder,
  apiClearCart,
  apiDeleteCartItem,
  apiGetCart,
  apiGetOrders,
  apiGetProducts,
  apiLoginUser,
  apiSubmitContact,
  apiUpdateCartItem,
} from './api';

beforeEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('cliente de API', () => {
  it('guarda el JWT y normaliza la sesión que devuelve Django', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        access: 'access-token',
        refresh: 'refresh-token',
        user: { id: 7, email: 'admin@example.com', run: '11111111K', role: 'admin', is_active: true },
      }),
    }));

    await apiLoginUser(' ADMIN@example.com ', 'secret');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/login\/$/),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'admin@example.com', password: 'secret' }),
      }),
    );
    expect(localStorage.getItem('apiAccessToken')).toBe('access-token');
    expect(JSON.parse(localStorage.getItem('sesionActiva'))).toEqual(expect.objectContaining({
      correo: 'admin@example.com',
      rol: 'admin',
      estado: 'activo',
    }));
  });

  it('normaliza la respuesta paginada DRF para el catálogo', async () => {
    localStorage.setItem('apiAccessToken', 'access-token');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        count: 1,
        results: [{ id: 3, name: 'Paracetamol', price: '1000', image: '/media/paracetamol.png', category: 'Medicamentos', is_offer: false }],
      }),
    }));

    await expect(apiGetProducts()).resolves.toEqual([
      expect.objectContaining({
        id: 3,
        nombre: 'Paracetamol',
        precio: 1000,
        src: '/media/paracetamol.png',
        categoria: 'Medicamentos',
        oferta: false,
      }),
    ]);
    expect(fetch.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer access-token');
  });

  it('muestra errores DRF en vez de ocultarlos', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ email: ['Este correo ya existe.'] }),
    }));

    await expect(apiGetProducts()).rejects.toThrow('Este correo ya existe.');
  });

  it('renueva un access token vencido y reintenta una sola vez', async () => {
    localStorage.setItem('apiAccessToken', 'expired');
    localStorage.setItem('apiRefreshToken', 'refresh-token');
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 401 })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ access: 'new-access' }) })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ results: [] }),
      }));

    await expect(apiGetProducts()).resolves.toEqual([]);

    expect(fetch).toHaveBeenCalledTimes(3);
    expect(localStorage.getItem('apiAccessToken')).toBe('new-access');
    expect(fetch.mock.calls[2][1].headers.get('Authorization')).toBe('Bearer new-access');
  });

  it('recorre todas las páginas DRF', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          next: 'http://localhost:12696/api/products/?page=2',
          results: [{ id: 1, name: 'Producto 1', price: 100, image: '/one.png', category: 'Cat', is_offer: false }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          next: null,
          results: [{ id: 2, name: 'Producto 2', price: 200, image: '/two.png', category: 'Cat', is_offer: true }],
        }),
      }));

    await expect(apiGetProducts()).resolves.toHaveLength(2);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls[1][0]).toBe('http://localhost:12696/api/products/?page=2');
  });

  it('rechaza una página que apunta a otro origen antes de reenviar el token', async () => {
    localStorage.setItem('apiAccessToken', 'access-token');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        next: 'https://otro-origen.example/api/products/?page=2',
        results: [{ id: 1, name: 'Producto', price: 100, image: '/one.png', category: 'Cat', is_offer: false }],
      }),
    }));

    await expect(apiGetProducts()).rejects.toThrow('origen distinto');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('consulta el carrito autenticado y normaliza los importes del servidor', async () => {
    localStorage.setItem('apiAccessToken', 'access-token');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        items: [{
          id: 7,
          product: { id: 1, name: 'Producto', price: '12.50', image: '/media/producto.png', category: 'Salud', is_offer: false },
          quantity: 2,
          line_total: '25.00',
        }],
        total: '25.00',
      }),
    }));

    await expect(apiGetCart()).resolves.toEqual({
      items: [{
        id: 7,
        product: expect.objectContaining({ nombre: 'Producto', precio: 12.5 }),
        quantity: 2,
        lineTotal: 25,
      }],
      total: 25,
    });
    expect(fetch.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer access-token');
  });

  it('agrega productos usando product_id y la cantidad indicada', async () => {
    localStorage.setItem('apiAccessToken', 'access-token');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        id: 7,
        product: { id: 1, name: 'Producto', price: '12.50', image: '/media/producto.png', category: 'Salud', is_offer: false },
        quantity: 2,
        line_total: '25.00',
      }),
    }));

    await apiAddCartItem(1, 2);

    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/cart\/items\/$/);
    expect(fetch.mock.calls[0][1].body).toBe(JSON.stringify({ product_id: 1, quantity: 2 }));
  });

  it('actualiza, elimina un ítem y vacía el carrito usando sus endpoints', async () => {
    localStorage.setItem('apiAccessToken', 'access-token');
    const updatedItem = {
      id: 7,
      product: { id: 1, name: 'Producto', price: '12.50', image: '/media/producto.png', category: 'Salud', is_offer: false },
      quantity: 3,
      line_total: '37.50',
    };
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => updatedItem })
      .mockResolvedValueOnce({ ok: true, status: 204 })
      .mockResolvedValueOnce({ ok: true, status: 204 }));

    await expect(apiUpdateCartItem(7, 3)).resolves.toEqual(expect.objectContaining({ quantity: 3, lineTotal: 37.5 }));
    await apiDeleteCartItem(7);
    await apiClearCart();

    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/cart\/items\/7\/$/);
    expect(fetch.mock.calls[0][1].method).toBe('PATCH');
    expect(fetch.mock.calls[0][1].body).toBe(JSON.stringify({ quantity: 3 }));
    expect(fetch.mock.calls[1][0]).toMatch(/\/api\/cart\/items\/7\/$/);
    expect(fetch.mock.calls[1][1].method).toBe('DELETE');
    expect(fetch.mock.calls[2][0]).toMatch(/\/api\/cart\/$/);
    expect(fetch.mock.calls[2][1].method).toBe('DELETE');
  });

  it('registra el checkout y consulta el historial con las rutas especificadas', async () => {
    localStorage.setItem('apiAccessToken', 'access-token');
    const order = {
      id: 12,
      status: 'pendiente',
      total: '25.00',
      created_at: '2026-11-19T15:30:00Z',
      items: [{ id: 18, product: 1, product_name: 'Producto', unit_price: '12.50', quantity: 2, line_total: '25.00' }],
    };
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: true, status: 201, json: async () => order })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => [order] }));

    await expect(apiCheckoutOrder()).resolves.toEqual(expect.objectContaining({
      id: 12,
      status: 'pendiente',
      total: 25,
    }));
    await expect(apiGetOrders()).resolves.toHaveLength(1);
    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/cart\/checkout\/$/);
    expect(fetch.mock.calls[0][1].body).toBe('{}');
    expect(fetch.mock.calls[1][0]).toMatch(/\/api\/orders\/$/);
  });

  it('envía consultas de contacto sin token a la API v1', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 5 }),
    }));

    await apiSubmitContact({
      nombreCompleto: 'Persona Ejemplo',
      email: 'PERSONA@example.cl',
      tipoColaboracion: 'VOLUNTARIADO_SALUD',
    });

    expect(fetch.mock.calls[0][0]).toBe('http://localhost:12696/api/v1/registros-interes/');
    expect(fetch.mock.calls[0][1].headers.has('Authorization')).toBe(false);
    expect(fetch.mock.calls[0][1].body).toBe(JSON.stringify({
      nombre_completo: 'Persona Ejemplo',
      email: 'persona@example.cl',
      telefono: '',
      organizacion: '',
      tipo_colaboracion: 'VOLUNTARIADO_SALUD',
      mensaje: '',
    }));
  });
});
