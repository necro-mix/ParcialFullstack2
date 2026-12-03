# ERS - Especificación de Requisitos del Software V2

## 1. Identificación

**Proyecto:** Farmacia de Raza  
**Tipo:** Aplicación web cliente-servidor
**Versión:** 2.0  
**Tecnologías verificadas:** React, JavaScript ES6+, JSX, Bootstrap 5, Vite,
CSS3, Django REST Framework, JWT y SQLite.

La API disponible en la ruta local `H:\APIsemestre4\apisemestre` está escrita
en Django, no Spring Boot. Esta diferencia se registra como brecha frente a la
pauta, no como una característica implementada.

## 2. Objetivo

Adaptar la tienda online existente a una aplicación React estructurada, responsable y mantenible, manteniendo la identidad visual, la paleta y los estados de interacción del frontend original.

## 3. Usuarios

- Visitante: consulta productos, categorías, ofertas, contenido y contacto.
- Cliente: registra su cuenta, inicia sesión y administra su carrito.
- Administrador: consulta estadísticas, administra usuarios y permisos.

## 4. Requisitos funcionales

| ID | Requisito |
|---|---|
| RF-01 | Convertir las páginas HTML existentes a componentes React reutilizables. |
| RF-02 | Consultar productos y gestionar productos y usuarios mediante los endpoints disponibles; el CRUD de usuarios no incluye creación ni eliminación desde el cliente. |
| RF-03 | Conectar las pantallas con las APIs Fullstack y móvil, mostrando los errores del servidor. |
| RF-04 | Implementar navegación entre inicio, productos, categorías, ofertas, historia, blog, contacto, login, registro, carrito, checkout y administración. |
| RF-05 | Implementar búsqueda y filtrado por categoría. |
| RF-06 | Consultar y modificar el carrito remoto asociado al usuario autenticado; el servidor calcula precios y totales. |
| RF-07 | Implementar registro, inicio de sesión y cierre de sesión. |
| RF-08 | Validar RUN, correo, contraseña, confirmación, región, comuna y dirección. |
| RF-09 | Registrar pedidos pendientes desde el carrito y confirmar la operación solo tras respuesta exitosa de la API; no procesar pagos. |
| RF-10 | Implementar panel administrativo con estadísticas, usuarios, estado y permisos. |
| RF-11 | Mantener diseño responsive mediante Bootstrap y CSS3. |
| RF-12 | Usar componentes con responsabilidades únicas, props y estado local cuando corresponda. |

## 5. Requisitos no funcionales

- Aplicación React moderna y estructurada.
- Responsividad para móvil, tablet y escritorio.
- Bootstrap 5 para layout y componentes responsivos.
- CSS3 externo y variables de apariencia preservadas.
- Semántica HTML, accesibilidad y mensajes de validación.
- Separación entre servicios API, componentes y páginas.
- Los datos de catálogo, usuarios, carrito y pedidos persisten en sus APIs; localStorage conserva solo la sesión JWT.
- En producción, el backend requiere `DJANGO_SECRET_KEY` por variable de entorno y `DJANGO_DEBUG=false`; los secretos no se almacenan en el código.
- La sesión JWT del frontend usa `localStorage`, accesible a JavaScript; HTTPS y prevención de XSS son requisitos de despliegue pendientes.
- La confirmación del checkout registra un pedido pendiente; no hay pago ni despacho.
- La API de contacto es independiente de la API Fullstack.

## 6. Testing

- Jasmine ejecuta pruebas unitarias de los datos y la persistencia.
- Jasmine con Karma y jsdom verifica siete casos del catálogo; esbuild transforma JSX.
- Vitest con Testing Library verifica flujos de interacción de componentes y páginas.
- Vitest genera cobertura V8 de `ProductCard` y `ProductGrid`.
- localStorage se usa únicamente para validar la persistencia de sesión.
- En la ejecución de revisión: Jasmine 4/4, Karma 7/7 y Vitest 41/41.
- En la ejecución de revisión: 9 pruebas de API Django pasaron.
- En la ejecución de revisión, la cobertura Vitest configurada fue 97.97% de
  sentencias, 87.87% de ramas, 100% de funciones y 97.97% de líneas para
  `ProductCard` y `ProductGrid`. Esos porcentajes no representan toda la
  aplicación.
- Las tres suites se ejecutan con `npm test`; `npm run test:coverage` produce
  el informe HTML y LCOV.

## 7. Restricciones

- El sistema frontend depende de las APIs remotas de Fullstack y contacto.
- La compra registra un pedido pendiente; no realiza una transacción financiera real ni gestiona despacho.
- La apariencia original no se modifica en colores, estados de interacción o estructura visual.

## 8. Criterios de aceptación

- [x] Compilación de producción correcta (`npm run build`).
- [x] Pruebas frontend Jasmine, Karma y Vitest ejecutadas correctamente.
- [x] Pruebas Django de `apifullstack` ejecutadas correctamente.
- [x] Registro e inicio de sesión integrados con el servicio JWT.
- [x] Catálogo, carrito y pedidos conectados a endpoints del backend.
- [x] Panel administrativo conectado a usuarios, productos y permisos.
- [x] El backend exige clave configurada al iniciar en producción y valida en servidor dominios de correo y permisos de mutación del carrito.
- [x] Paquetes comprimidos del frontend y del código fuente Django; el paquete backend excluye la base de datos y los archivos multimedia locales.
- [ ] Swagger/OpenAPI interactivo: no configurado en la API revisada.
- [ ] Backend Spring Boot: la API disponible es Django; requiere migración y
  validación adicional.
- [ ] Repositorio GitHub público del backend: la carpeta local no contiene un
  repositorio Git ni se verificó un enlace público.

Los resultados y límites de la revisión están descritos en
[API_INTEGRACION.md](./API_INTEGRACION.md). El manual funcional está en
[MANUAL_USUARIO.md](./MANUAL_USUARIO.md).
