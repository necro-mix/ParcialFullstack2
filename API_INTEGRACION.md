# Documento de APIs e integración

## 1. Componentes

La aplicación cliente React/Vite se integra con dos servicios Django REST
Framework:

| Servicio | Uso | Prefijo |
|---|---|---|
| API Fullstack (`apifullstack`) | Autenticación, productos, usuarios, permisos, carrito y pedidos | `/api/` |
| API móvil (`apimoviles`) | Formulario público de contacto | `/api/v1/` |

La aplicación web usa JSON. Los listados principales del servicio Fullstack
pueden responder como listas o como paginación DRF (`count`, `next`,
`previous`, `results`). El cliente recorre las páginas y normaliza los campos
para la interfaz.

## 2. Configurar el cliente

1. Copia `.env.example` a `.env.local` en la raíz del frontend.
2. Configura las direcciones accesibles desde el navegador:

```dotenv
VITE_API_BASE_URL=http://<host>:<puerto>/api/
VITE_CONTACT_API_BASE_URL=http://<host>:<puerto>/api/v1/
```

3. Configura `CORS_ALLOWED_ORIGINS` en Django con el origen exacto del frontend,
   por ejemplo `http://localhost:5173`.
4. Reinicia Vite tras cambiar `.env.local`. No publiques ese archivo.
5. Para producción, configura `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=false`,
   `ALLOWED_HOSTS` y `CORS_ALLOWED_ORIGINS` en el entorno del servidor. Django
   no inicia en modo producción si falta `DJANGO_SECRET_KEY`.

La URL predeterminada (`localhost:12696`) solo conecta con una API que se ejecuta
en el mismo equipo que el navegador. Si el frontend se abre desde otro
dispositivo, configura el host accesible de la API en `.env.local`. Para
producción se requiere HTTPS, un dominio estable y CORS restringido a los
orígenes autorizados.

## 3. Endpoints consumidos

### Autenticación

| Método | Ruta | Acceso | Propósito |
|---|---|---|---|
| `POST` | `/api/auth/register/` | Público | Registrar usuario; el backend asigna el rol inicial |
| `POST` | `/api/auth/login/` | Público | Iniciar sesión y obtener JWT y datos de usuario |
| `POST` | `/api/auth/refresh/` | Público | Renovar el access token |

Las solicitudes autenticadas envían `Authorization: Bearer <access>`. El cliente
renueva una vez un access token rechazado; si la renovación falla, limpia la
sesión local y solicita autenticarse de nuevo.

### Productos y usuarios

| Método | Ruta | Acceso | Propósito |
|---|---|---|---|
| `GET` | `/api/products/` | Público | Consultar catálogo |
| `POST` | `/api/products/` | Admin/moderador | Crear producto |
| `PATCH`, `DELETE` | `/api/products/{id}/` | Admin/moderador | Modificar o eliminar producto |
| `GET` | `/api/users/` | Admin/moderador | Consultar usuarios visibles para el rol |
| `PATCH` | `/api/users/{id}/` | Admin/moderador | Modificar datos o estado, sujeto a jerarquía |
| `GET`, `PATCH` | `/api/users/{id}/permissions/` | Admin | Consultar o cambiar permisos |

Campos de producto: `id`, `name`, `price`, `image`, `category`, `is_offer`.
Campos de usuario expuestos: `id`, `email`, `run`, `first_name`, `last_name`,
`role`, `is_active`. Las respuestas de usuario no deben incluir contraseñas ni
tokens.

### Carrito e historial

| Método | Ruta | Acceso | Propósito |
|---|---|---|---|
| `GET` | `/api/cart/` | JWT y permiso `ver-carrito` | Consultar carrito |
| `DELETE` | `/api/cart/` | JWT y permiso `comprar` | Vaciar carrito |
| `POST` | `/api/cart/items/` | JWT y permiso `comprar` | Agregar producto |
| `PATCH`, `DELETE` | `/api/cart/items/{id}/` | JWT y permiso `comprar` | Cambiar cantidad o quitar producto |
| `POST` | `/api/cart/checkout/` | JWT y permiso `comprar` | Crear pedido pendiente |
| `GET` | `/api/orders/` | JWT y permiso `ver-historial` | Consultar historial propio |

El servidor es la fuente de verdad para cantidades, precios y totales. La
confirmación crea un pedido pendiente y vacía el carrito solo al guardar la
operación. No hay pagos, despacho ni endpoint de detalle individual del pedido
en el contrato actual.

### Contacto

| Método | Ruta | Acceso | Propósito |
|---|---|---|---|
| `POST` | `/api/v1/registros-interes/` | Público | Enviar una consulta o propuesta |

Campos requeridos: `nombre_completo`, `email`, `tipo_colaboracion`. Campos
opcionales: `telefono`, `organizacion`, `mensaje`. Los valores de
`tipo_colaboracion` son `DONACION_TRATAMIENTO`, `DONACION_EQUIPAMIENTO`,
`VOLUNTARIADO_SALUD` y `ALIANZA_EMPRESA_SALUD`. El cliente no envía
`contactado`; el servidor lo inicializa.

El backend aplica también al registro la lista de dominios que valida el
frontend. Credenciales incorrectas o cuentas inactivas responden `401`;
solicitudes autenticadas sin permisos suficientes responden `403`.
Los mensajes de validación del servidor se presentan en español.

## 4. Roles y permisos

Los roles disponibles son `usuario`, `moderador` y `admin`. El backend es
responsable de autorizar cada operación; la interfaz solo oculta o presenta
controles. Los moderadores no deben acceder a cuentas administradoras ni
asignar el rol de administrador. Solo el administrador gestiona permisos. El
permiso `ver-historial` está habilitado por defecto para cuentas nuevas y
existentes; se puede desactivar individualmente desde el panel. El carrito y las
compras aplican además `ver-carrito` y `comprar`.

## 5. Ejecutar verificaciones

Desde la raíz del frontend:

```powershell
npm ci
npm test
npm run test:coverage
npm run build
```

Desde la raíz del proyecto Django:

```powershell
python -m pip install -r requirements.txt
python manage.py check
python manage.py test apifullstack
```

Las pruebas de frontend usan respuestas simuladas; las pruebas Django crean una
base temporal y ejercitan endpoints y permisos. Para ejecutar la aplicación con
datos reales, la base de datos y ambas APIs deben estar disponibles.

## 6. Documentación interactiva y diferencias de arquitectura

El backend disponible en `H:\APIsemestre4\apisemestre` está implementado en
Django y Django REST Framework, no en Spring Boot. En la versión revisada no se
encontró una interfaz Swagger/OpenAPI configurada. La documentación de rutas
anterior describe el contrato que usa el cliente, pero no sustituye Swagger ni
una especificación OpenAPI servida por el backend.

El paquete [EntregaBackendDjango.zip](./EntregaBackendDjango.zip) contiene el
código del proyecto y las migraciones, pero excluye `db.sqlite3` y `media/` para
no distribuir datos de cuentas ni fotografías de perfil. Tras extraerlo, instala
las dependencias y ejecuta `python manage.py migrate`; la base resultante está
vacía y requiere configurar productos y cuentas administrativas.

El frontend está en el repositorio público
[`necro-mix/ParcialFullstack2`](https://github.com/necro-mix/ParcialFullstack2).
La carpeta del backend local no es un repositorio Git, por lo que no se puede
proporcionar un enlace público verificado para ese proyecto.

La pauta solicita un backend Spring Boot y Swagger. Cumplir literalmente ese
criterio requiere una decisión de alcance: migrar el backend a Spring Boot y
revalidar autenticación, permisos, persistencia, contacto y todas las
integraciones. Esa sustitución no se realiza en esta entrega porque implicaría
reemplazar la arquitectura y arriesgar la funcionalidad existente.
