# Manual de usuario - Farmacia de Raza

## 1. Propósito

Esta guía explica cómo navegar por Farmacia de Raza, crear una cuenta, revisar
el catálogo, administrar el carrito y enviar una consulta. La aplicación registra
pedidos pendientes en el servidor; no procesa pagos ni coordina despachos.

## 2. Acceso y navegación

Abre el sitio desde la dirección que te entregue el equipo. La barra superior
permite acceder a Inicio, Productos, Categorías, Ofertas, Nosotros, Blog y
Contacto. Usa el buscador y el filtro de categoría en el catálogo para encontrar
productos. Las tarjetas muestran el nombre, precio e indicación de oferta cuando
corresponde.

Si el servidor no está disponible, la página muestra un mensaje de error. No se
reemplazan los productos del servidor con datos guardados en el navegador.

## 3. Crear una cuenta

1. Selecciona **Crear Cuenta**.
2. Completa los campos obligatorios: RUN sin puntos ni guion, correo,
   nombre, apellidos, contraseña, región, comuna y dirección.
3. Usa una dirección de `@duoc.cl`, `@profesor.duoc.cl` o `@gmail.com`.
4. Escribe una contraseña de al menos 8 caracteres y repítela.
5. Selecciona **Confirmar y Crear Cuenta**. Si el servidor acepta el registro,
   verás un mensaje y luego podrás iniciar sesión.

Los campos marcados con asterisco son obligatorios. El formulario informa los
errores de validación o los mensajes recibidos desde el servidor.

## 4. Iniciar y cerrar sesión

1. Selecciona **Iniciar Sesión** e ingresa el correo y la contraseña de tu
   cuenta.
2. Al autenticarse, la aplicación habilita las opciones permitidas por tu rol y
   los permisos que entrega el servidor.
3. Usa **Cerrar Sesión** en la navegación para terminar la sesión en este
   navegador.

Si la sesión vence, la aplicación intenta renovarla con el token de actualización.
Si no es posible, solicita iniciar sesión otra vez.

## 5. Agregar productos al carrito

1. Inicia sesión.
2. Abre **Productos**, **Categorías** u **Ofertas**.
3. Selecciona **Agregar al carrito** en el producto deseado. La aplicación
   confirma la operación o muestra el error recibido.
4. Selecciona **Carrito** para revisar productos, precios, cantidades y total.
   El servidor calcula los importes con los precios vigentes.
5. Cambia la cantidad usando el campo correspondiente; el cambio se envía al
   perder el foco. Usa **Quitar** para retirar una línea o **Vaciar carrito**
   para eliminar todo el contenido.

El carrito pertenece a la cuenta y se consulta en el servidor. Si no has iniciado
sesión, puedes navegar por el catálogo, pero debes entrar a tu cuenta para usar
el carrito.

## 6. Confirmar un pedido

1. Revisa el carrito y selecciona **Continuar con el pedido**.
2. En la pantalla de confirmación, elige **Confirmar pedido**.
3. Espera la respuesta del servidor. Solo si el servidor registra el pedido verás la
   confirmación y podrás consultarlo en **Historial de pedidos**.

El pedido queda pendiente. Este sitio no realiza cobros, no procesa pagos y no
guarda datos de despacho. Si la operación falla, se muestra el error y no se
presenta una confirmación de compra.

El historial está habilitado por defecto para las cuentas. Si un administrador
lo desactivó y el servidor deniega el acceso, contacta al administrador del sistema.

## 7. Enviar una consulta

1. Abre **Contacto**.
2. Ingresa nombre completo, correo y tipo de colaboración.
3. Si corresponde, agrega teléfono, organización y mensaje.
4. Selecciona **Enviar consulta** y espera la respuesta del servidor.

Los campos opcionales pueden quedar vacíos. El formulario confirma el envío solo
cuando el servidor responde correctamente; si ocurre un error, puedes corregir
los datos o volver a intentarlo.

## 8. Panel administrativo

Esta sección está destinada a cuentas autorizadas:

- **Administrador:** puede consultar usuarios y productos, gestionar sus
  estados y permisos, y administrar el catálogo.
- **Moderador:** puede gestionar usuarios visibles y productos; no puede
  administrar permisos ni modificar cuentas administradoras.

Las operaciones se validan en el servidor. Si una acción no está permitida, se
mostrará el error de autorización correspondiente. No se debe compartir la
contraseña ni los tokens de una cuenta administrativa.

## 9. Preguntas frecuentes

**No puedo iniciar sesión.** Verifica correo y contraseña. Una cuenta bloqueada
no puede autenticarse; consulta al administrador si el problema continúa.

**No aparecen productos o el carrito no carga.** Comprueba la conexión al
servidor. La aplicación muestra el error recibido y no inventa datos locales.

**¿Se realizó un cobro al confirmar?** No. La confirmación solo registra un pedido
pendiente en el servidor.

**¿Puedo revisar el historial?** Sí, si iniciaste sesión y tu cuenta tiene el
permiso `ver-historial`.

**¿Dónde solicito ayuda?** Usa el formulario de **Contacto** para enviar una
consulta o propuesta de colaboración.

## 10. Privacidad y recomendaciones

Usa el sitio únicamente en la dirección oficial entregada por el equipo. No
ingreses credenciales reales si el sitio o el servidor se están ejecutando mediante
HTTP sin cifrado. Cierra la sesión al terminar, especialmente en un dispositivo
compartido.
