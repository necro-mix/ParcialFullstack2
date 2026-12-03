const API_BASE_URL = String(
  import.meta.env?.VITE_API_BASE_URL || 'http://localhost:12696/api/',
).trim();
const API_ROOT = new URL(API_BASE_URL.endsWith('/') ? API_BASE_URL : `${API_BASE_URL}/`);
const CONTACT_API_BASE_URL = String(
  import.meta.env?.VITE_CONTACT_API_BASE_URL || `${API_ROOT.origin}/api/v1/`,
).trim();
const CONTACT_API_ROOT = new URL(
  CONTACT_API_BASE_URL.endsWith('/') ? CONTACT_API_BASE_URL : `${CONTACT_API_BASE_URL}/`,
);
const ACCESS_TOKEN_KEY = 'apiAccessToken';
const REFRESH_TOKEN_KEY = 'apiRefreshToken';

function emit(name) {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(name));
}

function normalizeUser(user) {
  if (!user || typeof user !== 'object') {
    throw new Error('El servidor devolvió un usuario con un formato inválido.');
  }
  const email = user.email ?? user.correo;
  const role = user.role ?? user.rol;
  const isActive = user.is_active ?? user.activo;
  if (
    user.id === undefined
    || typeof email !== 'string'
    || typeof user.run !== 'string'
    || !['usuario', 'moderador', 'admin'].includes(role)
    || typeof isActive !== 'boolean'
  ) {
    throw new Error('El servidor devolvió un usuario con un formato inválido.');
  }

  return {
    id: user.id,
    correo: email,
    run: user.run,
    nombre: user.first_name ?? user.nombre ?? '',
    apellidos: user.last_name ?? user.apellidos ?? '',
    rol: role,
    estado: isActive ? 'activo' : 'bloqueado',
  };
}

function normalizeProduct(product) {
  if (!product || typeof product !== 'object') {
    throw new Error('El servidor devolvió un producto con un formato inválido.');
  }
  const nombre = product.name ?? product.nombre;
  const precio = Number(product.price ?? product.precio);
  const src = product.image ?? product.src;
  const categoria = product.category ?? product.categoria;
  const oferta = product.is_offer ?? product.oferta;
  if (
    product.id === undefined
    || typeof nombre !== 'string'
    || !nombre
    || !Number.isFinite(precio)
    || precio <= 0
    || typeof src !== 'string'
    || !src
    || typeof categoria !== 'string'
    || !categoria
    || typeof oferta !== 'boolean'
  ) {
    throw new Error('El servidor devolvió un producto con un formato inválido.');
  }

  const normalized = {
    id: product.id,
    nombre,
    precio,
    src,
    categoria,
    oferta,
  };
  return normalized;
}

function normalizeCartItem(item) {
  if (!item || typeof item !== 'object' || item.id === undefined) {
    throw new Error('El servidor devolvió un artículo del carrito con un formato inválido.');
  }
  const quantity = Number(item.quantity);
  const product = normalizeProduct(item.product);
  const lineTotal = Number(item.line_total);
  if (!Number.isInteger(quantity) || quantity < 1 || !Number.isFinite(lineTotal)) {
    throw new Error('El servidor devolvió un artículo del carrito con un formato inválido.');
  }
  return { id: item.id, product, quantity, lineTotal };
}

function normalizeOrder(order) {
  if (!order || typeof order !== 'object' || order.id === undefined || !Array.isArray(order.items)) {
    throw new Error('El servidor devolvió un pedido con un formato inválido.');
  }
  const total = Number(order.total);
  if (!Number.isFinite(total) || typeof order.status !== 'string') {
    throw new Error('El servidor devolvió un pedido con un formato inválido.');
  }
  const items = order.items.map((item) => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unit_price);
    const lineTotal = Number(item.line_total);
    if (
      item.id === undefined
      || item.product === undefined
      || typeof item.product_name !== 'string'
      || !Number.isInteger(quantity)
      || quantity < 1
      || !Number.isFinite(unitPrice)
      || !Number.isFinite(lineTotal)
    ) {
      throw new Error('El servidor devolvió un pedido con un formato inválido.');
    }
    return {
      id: item.id,
      productId: item.product,
      productName: item.product_name,
      unitPrice,
      quantity,
      lineTotal,
    };
  });
  return { id: order.id, status: order.status, total, createdAt: order.created_at, items };
}

function resolveRequestUrl(path, apiRoot = API_ROOT) {
  const isAbsoluteUrl = /^https?:\/\//i.test(path);
  const endpoint = isAbsoluteUrl ? path : path.replace(/^\/api\/?/, '').replace(/^\/+/, '');
  const url = new URL(endpoint, apiRoot);
  if (url.origin !== apiRoot.origin || !url.pathname.startsWith(apiRoot.pathname)) {
    throw new Error('El servidor devolvió un enlace a un origen distinto al configurado.');
  }
  return url.toString();
}

async function getAllPages(path, normalize) {
  const firstPage = await request(path);
  if (Array.isArray(firstPage)) return firstPage.map(normalize);
  if (!Array.isArray(firstPage?.results)) {
    throw new Error('El servidor devolvió una lista con un formato inválido.');
  }

  const items = [...firstPage.results];
  const visited = new Set([resolveRequestUrl(path)]);
  let next = firstPage.next;
  while (next) {
    if (typeof next !== 'string') {
      throw new Error('El servidor devolvió un enlace de paginación inválido.');
    }
    const url = resolveRequestUrl(next);
    if (visited.has(url)) throw new Error('El servidor devolvió un ciclo en la paginación.');
    visited.add(url);
    const page = await request(url);
    if (!Array.isArray(page?.results)) {
      throw new Error('El servidor devolvió una página con un formato inválido.');
    }
    items.push(...page.results);
    next = page.next;
  }
  return items.map(normalize);
}

async function getErrorMessage(response) {
  const body = await response.json().catch(() => null);
  if (typeof body?.detail === 'string') return body.detail;
  if (typeof body?.message === 'string') return body.message;
  if (body && typeof body === 'object') {
    const firstError = Object.values(body).flat().find((value) => typeof value === 'string');
    if (firstError) return firstError;
  }
  return `La solicitud al servidor falló (${response.status}).`;
}

async function request(path, {
  method = 'GET',
  body,
  authenticated = true,
  retry = true,
  apiRoot = API_ROOT,
} = {}) {
  const headers = new Headers();
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  if (authenticated) {
    const access = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (access) headers.set('Authorization', `Bearer ${access}`);
  }

  let response;
  try {
    response = await fetch(resolveRequestUrl(path, apiRoot), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('No fue posible conectar con el servidor. Revisa la dirección y tu conexión.');
  }

  if (response.status === 401 && authenticated && retry) {
    const refresh = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (refresh) {
      let refreshed;
      try {
        refreshed = await fetch(resolveRequestUrl('/api/auth/refresh/'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh }),
        });
      } catch {
        refreshed = null;
      }

      if (refreshed?.ok) {
        const tokens = await refreshed.json();
        if (tokens.access) {
          localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access);
          return request(path, { method, body, authenticated, retry: false, apiRoot });
        }
      }
    }
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem('sesionActiva');
    emit('sessionchange');
    throw new Error('Tu sesión expiró. Inicia sesión nuevamente.');
  }

  if (!response.ok) throw new Error(await getErrorMessage(response));
  if (response.status === 204) return null;
  return response.json();
}

function toApiUser(user) {
  return {
    email: user.correo,
    run: user.run,
    first_name: user.nombre,
    last_name: user.apellidos,
    role: user.rol,
  };
}

function toApiProduct(product) {
  return {
    name: product.nombre,
    price: Number(product.precio),
    image: product.src,
    category: product.categoria,
    is_offer: Boolean(product.oferta),
  };
}

export async function apiLoginUser(email, password) {
  const result = await request('/api/auth/login/', {
    method: 'POST',
    authenticated: false,
    body: { email: String(email).trim().toLowerCase(), password },
  });
  if (!result?.access || !result?.refresh || !result?.user) {
    throw new Error('La respuesta del servidor no contiene los datos de sesión esperados.');
  }

  const user = normalizeUser(result.user);
  localStorage.setItem(ACCESS_TOKEN_KEY, result.access);
  localStorage.setItem(REFRESH_TOKEN_KEY, result.refresh);
  localStorage.setItem('sesionActiva', JSON.stringify(user));
  emit('sessionchange');
  return { exito: true, mensaje: 'Inicio de sesión exitoso.' };
}

export async function apiRegisterUser(user) {
  await request('/api/auth/register/', {
    method: 'POST',
    authenticated: false,
    body: {
      email: String(user.correo).trim().toLowerCase(),
      run: user.run,
      password: user.contrasena,
      first_name: user.nombre,
      last_name: user.apellidos,
      region: user.region,
      commune: user.comuna,
      address: user.direccion,
    },
  });
  return { exito: true, mensaje: 'Usuario registrado exitosamente.' };
}

export async function apiGetProducts() {
  return getAllPages('/api/products/', normalizeProduct);
}

export async function apiCreateProduct(product) {
  const result = await request('/api/products/', { method: 'POST', body: toApiProduct(product) });
  emit('productschange');
  return normalizeProduct(result);
}

export async function apiUpdateProduct(id, product) {
  const result = await request(`/api/products/${encodeURIComponent(id)}/`, {
    method: 'PATCH',
    body: toApiProduct(product),
  });
  emit('productschange');
  return normalizeProduct(result);
}

export async function apiDeleteProduct(id) {
  await request(`/api/products/${encodeURIComponent(id)}/`, { method: 'DELETE' });
  emit('productschange');
}

export async function apiGetUsers() {
  return getAllPages('/api/users/', normalizeUser);
}

export async function apiUpdateUser(id, updates) {
  const result = await request(`/api/users/${encodeURIComponent(id)}/`, {
    method: 'PATCH',
    body: toApiUser(updates),
  });
  emit('userschange');
  return normalizeUser(result);
}

export async function apiSetUserState(id, state) {
  const result = await request(`/api/users/${encodeURIComponent(id)}/`, {
    method: 'PATCH',
    body: { is_active: state === 'activo' },
  });
  emit('userschange');
  return normalizeUser(result);
}

export async function apiGetUserPermissions(id) {
  const result = await request(`/api/users/${encodeURIComponent(id)}/permissions/`);
  const permissions = result.permissions;
  if (!permissions || typeof permissions !== 'object' || Array.isArray(permissions)) {
    throw new Error('El servidor devolvió permisos con un formato inválido.');
  }
  if (Object.values(permissions).some((value) => typeof value !== 'boolean')) {
    throw new Error('El servidor devolvió permisos con un formato inválido.');
  }
  return permissions;
}

export async function apiSaveUserPermissions(id, permissions) {
  await request(`/api/users/${encodeURIComponent(id)}/permissions/`, {
    method: 'PATCH',
    body: { permissions },
  });
  emit('userschange');
}

export async function apiGetCart() {
  const result = await request('/api/cart/');
  if (!Array.isArray(result?.items)) {
    throw new Error('El servidor devolvió un carrito con un formato inválido.');
  }
  const total = Number(result.total);
  if (!Number.isFinite(total)) {
    throw new Error('El servidor devolvió un carrito con un formato inválido.');
  }
  return { items: result.items.map(normalizeCartItem), total };
}

export async function apiAddCartItem(productId, quantity = 1) {
  const result = await request('/api/cart/items/', {
    method: 'POST',
    body: { product_id: productId, quantity },
  });
  const item = normalizeCartItem(result);
  emit('cartchange');
  return item;
}

export async function apiUpdateCartItem(id, quantity) {
  const result = await request(`/api/cart/items/${encodeURIComponent(id)}/`, {
    method: 'PATCH',
    body: { quantity },
  });
  const item = normalizeCartItem(result);
  emit('cartchange');
  return item;
}

export async function apiDeleteCartItem(id) {
  await request(`/api/cart/items/${encodeURIComponent(id)}/`, { method: 'DELETE' });
  emit('cartchange');
}

export async function apiClearCart() {
  await request('/api/cart/', { method: 'DELETE' });
  emit('cartchange');
}

export async function apiCheckoutOrder() {
  const result = await request('/api/cart/checkout/', { method: 'POST', body: {} });
  const order = normalizeOrder(result);
  emit('cartchange');
  emit('orderschange');
  return order;
}

export async function apiGetOrders() {
  return getAllPages('/api/orders/', normalizeOrder);
}

export async function apiSubmitContact(contact) {
  return request('registros-interes/', {
    method: 'POST',
    authenticated: false,
    apiRoot: CONTACT_API_ROOT,
    body: {
      nombre_completo: contact.nombreCompleto,
      email: String(contact.email).trim().toLowerCase(),
      telefono: contact.telefono || '',
      organizacion: contact.organizacion || '',
      tipo_colaboracion: contact.tipoColaboracion,
      mensaje: contact.mensaje || '',
    },
  });
}
