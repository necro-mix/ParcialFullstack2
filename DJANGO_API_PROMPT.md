# Prompt para construir la API Django de Farmacia de Raza

Copia este prompt en la IA que implementará el backend:

---

Actúa como desarrollador/a senior de Django y Django REST Framework. Mantén y amplía una API REST para el frontend existente **Farmacia de Raza**, una aplicación React 18 + Vite en español. La API disponible está en `http://192.168.1.94:12696/api/` y ya implementa autenticación JWT, usuarios, permisos y productos según el contrato de este documento. Antes de cambiar archivos, inspecciona el backend y sus dependencias; conserva su estructura, datos y comportamiento. No hagas migraciones destructivas ni cambies rutas/campos consumidos por el frontend sin actualizar ambos lados.

## Alcance funcional existente

El cliente tiene un catálogo de productos con nombre, precio, imagen, categoría y oferta; registro e inicio de sesión; un panel administrativo; carrito, checkout e historial en la API Fullstack; y un formulario público de contacto en una API móvil `/api/v1/`. El checkout solo registra un pedido pendiente: no procesa pagos ni recibe datos de despacho. El backend no tiene endpoint de detalle de pedido por ID, catálogo geográfico ni carga de imágenes. No afirmes que una compra/consulta se guardó sin una respuesta satisfactoria de la API.

Los roles son `usuario`, `moderador` y `admin`. El panel permite a administradores y moderadores gestionar usuarios/productos; solo administradores administran permisos y pueden asignar el rol admin. Un moderador no puede editar ni bloquear administradores ni asignar el rol admin. Estas reglas deben validarse en el servidor, no confiar en las restricciones de la interfaz.

## Requisitos técnicos y de seguridad

- Usa Django REST Framework y JWT con `djangorestframework-simplejwt`.
- Usa una identidad de usuario basada en email único (un modelo de usuario personalizado si el proyecto aún no tiene usuarios/migraciones incompatibles). Nunca devuelvas contraseñas, hashes, tokens de refresh en listados ni datos sensibles no requeridos.
- Configura CORS para el origen del frontend por variable de entorno; no uses `CORS_ALLOW_ALL_ORIGINS` en producción. Lee secretos y configuración sensible desde variables de entorno.
- Valida en servidor emails, RUN, campos requeridos, precios positivos, rutas/URLs de imágenes, roles permitidos y permisos. Usa contraseñas seguras y validadores Django; nunca almacenes contraseñas en texto plano.
- El formulario actual permite los dominios `duoc.cl`, `profesor.duoc.cl` y `gmail.com`; conserva esta regla también en el backend para evitar que se omita llamando directamente a la API. El frontend exige contraseñas de 8 a 128 caracteres y Django debe aplicar sus propios validadores.
- Los productos publicados pueden consultarse sin autenticación. Mutaciones de productos requieren usuario autenticado con rol `admin` o `moderador`.
- Registro e inicio de sesión son públicos. En registro fuerza `role=usuario` y `is_active=true`; ignora/rechaza cualquier rol enviado por el cliente. Un usuario inactivo no debe autenticarse.
- El listado y edición de usuarios requieren autenticación de rol `admin` o `moderador`. Aplica en el servidor las restricciones de jerarquía anteriores y evita que un moderador cambie roles de admin. Solo admin puede crear/cambiar permisos.
- Devuelve errores en formato DRF (`{"detail":"..."}` o errores por campo) con códigos HTTP correctos: 400 validación, 401 sin sesión, 403 sin autorización, 404 inexistente, 409 para conflictos si corresponde.
- Añade paginación DRF compatible con el cliente (`{"count": n, "next": null, "previous": null, "results": [...]}`), manteniendo el orden estable. Si no usas paginación, devuelve arreglos JSON.
- Documenta ejecución, variables, migraciones, creación de admin y CORS. Añade pruebas automatizadas de modelos, endpoints, autenticación, permisos y restricciones de moderador/admin.
- No cambies ni publiques el frontend, credenciales reales, datos personales ni archivos `.env`. No hagas migraciones destructivas.

## Contrato API obligatorio

Prefijo `/api/`. Las respuestas de detalle/listado deben usar exactamente los campos indicados; pueden incluir otros campos no sensibles.

### Autenticación

`POST /api/auth/register/` — público; recibe:

```json
{
  "email": "persona@gmail.com",
  "run": "19011022K",
  "password": "una contraseña",
  "first_name": "Nombre",
  "last_name": "Apellido",
  "region": "Región Metropolitana",
  "commune": "Santiago",
  "address": "Dirección 123"
}
```

Responde `201` con usuario creado (`id`, `email`, `run`, `first_name`, `last_name`, `role`, `is_active`), sin iniciar sesión automáticamente. `role` debe ser `usuario`.

`POST /api/auth/login/` — público; recibe `{"email":"...","password":"..."}`. Responde `200`:

```json
{
  "access": "<JWT access>",
  "refresh": "<JWT refresh>",
  "user": {
    "id": 1,
    "email": "admin@ejemplo.cl",
    "run": "11111111K",
    "first_name": "Admin",
    "last_name": "Farmacia",
    "role": "admin",
    "is_active": true
  }
}
```

`POST /api/auth/refresh/` — público; recibe `{"refresh":"<JWT refresh>"}` y responde `{"access":"<JWT access>"}`. El resto de rutas protegidas usa `Authorization: Bearer <access>`.

### Productos

Modelo/serializador: `id` (entero), `name` (texto), `price` (número), `image` (URL o ruta servible como texto), `category` (texto), `is_offer` (booleano).

- `GET /api/products/` público → arreglo de productos o paginación DRF.
- `POST /api/products/` protegido por rol admin/moderador; recibe `name`, `price`, `image`, `category`, `is_offer`; responde `201` con el producto.
- `PATCH /api/products/{id}/` protegido; acepta esos campos opcionalmente; responde producto actualizado.
- `DELETE /api/products/{id}/` protegido; responde `204`.

### Usuarios y permisos

El usuario serializado usa `id`, `email`, `run`, `first_name`, `last_name`, `role` (`usuario`, `moderador`, `admin`) e `is_active` (booleano). Nunca incluir credenciales.

- `GET /api/users/` requiere admin/moderador; devuelve usuarios y respeta la visibilidad por jerarquía (moderadores no reciben datos de admins).
- `PATCH /api/users/{id}/` requiere admin/moderador. Acepta parcialmente `email`, `run`, `first_name`, `last_name`, `role` e/o `is_active`. Aplica las restricciones de rol y jerarquía en servidor.
- `GET /api/users/{id}/permissions/` requiere admin; responde `{"permissions": {...}}`.
- `PATCH /api/users/{id}/permissions/` requiere admin; recibe `{"permissions": {...}}` y responde `{"permissions": {...}}`.

Las claves de permisos existentes son `ver-productos`, `comprar`, `ver-carrito`, `acceso-admin`, `editar-perfil`, `ver-historial`. Valores booleanos. Inicializa de forma segura los no especificados:

```json
{
  "ver-productos": true,
  "comprar": true,
  "ver-carrito": true,
  "acceso-admin": false,
  "editar-perfil": true,
  "ver-historial": false
}
```

### Carrito

Todos los endpoints requieren JWT. El servidor aplica el permiso `ver-carrito` al listado y `comprar` a las mutaciones correspondientes.

- `GET /api/cart/` → `{"items":[{"id":7,"product":{"id":1,"name":"Producto","price":"12.50","image":"/media/producto.png","category":"Categoría","is_offer":false},"quantity":2,"line_total":"25.00"}],"total":"25.00"}`. El servidor calcula los importes con el precio actual.
- `POST /api/cart/items/` recibe `{"product_id":1,"quantity":2}`. `quantity` es opcional y vale 1; sumar un producto ya presente incrementa su cantidad. Responde `201` si crea un ítem o `200` si incrementa uno existente, con el formato de ítem anterior.
- `PATCH /api/cart/items/{id}/` recibe `{"quantity":3}` y devuelve el ítem actualizado.
- `DELETE /api/cart/items/{id}/` elimina un ítem del usuario autenticado y responde `204`.
- `DELETE /api/cart/` vacía el carrito y responde `204`.

### Checkout e historial

- `POST /api/cart/checkout/` requiere JWT y permiso `comprar`; recibe `{}`. El servidor calcula el total desde el carrito y, al guardar el pedido, vacía el carrito. Responde `201` con `id`, `status`, `total`, `created_at` e `items` que contienen `id`, `product`, `product_name`, `unit_price`, `quantity` y `line_total`.
- `GET /api/orders/` requiere JWT y permiso `ver-historial`; devuelve los pedidos del usuario autenticado, como arreglo o paginación DRF compatible.
- No existe `GET /api/orders/{id}/`.
- El checkout no recibe ni guarda destinatario, dirección o teléfono y no procesa pagos.

### Contacto (API móvil)

Base URL: `http://<host>:<puerto>/api/v1`.

- `POST /api/v1/registros-interes/` es público y recibe `nombre_completo`, `email`, `tipo_colaboracion` y opcionalmente `telefono`, `organizacion` y `mensaje`.
- `tipo_colaboracion` acepta `DONACION_TRATAMIENTO`, `DONACION_EQUIPAMIENTO`, `VOLUNTARIADO_SALUD` o `ALIANZA_EMPRESA_SALUD`. No envíes `contactado`; el servidor lo establece en `false`.
- Responde `201` con los datos del registro, `contactado` y `fecha_creacion`.

## Verificación y entrega

Ejecuta migraciones y la suite de pruebas pertinente. Prueba también el flujo completo: registro → login → consulta de productos → CRUD con admin/moderador → visibilidad/estado de usuarios → permisos solo admin → refresh JWT → rechazo de usuarios inactivos. Informa los archivos creados/modificados, comandos ejecutados, variables necesarias y cualquier limitación que quede. No afirmes que una prueba pasó si no la ejecutaste.

---
