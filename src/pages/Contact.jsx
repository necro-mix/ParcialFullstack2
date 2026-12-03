import { useState } from 'react';
import { apiSubmitContact } from '../api';

const collaborationTypes = [
  ['DONACION_TRATAMIENTO', 'Donación de tratamiento'],
  ['DONACION_EQUIPAMIENTO', 'Donación de equipamiento'],
  ['VOLUNTARIADO_SALUD', 'Voluntariado en salud'],
  ['ALIANZA_EMPRESA_SALUD', 'Alianza empresa de salud'],
];

export default function Contact() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const result = await apiSubmitContact({
        nombreCompleto: data.get('nombre_completo'),
        email: data.get('email'),
        telefono: data.get('telefono'),
        organizacion: data.get('organizacion'),
        tipoColaboracion: data.get('tipo_colaboracion'),
        mensaje: data.get('mensaje'),
      });
      setSuccess(`Consulta enviada correctamente${result?.id ? ` (N.º ${result.id})` : ''}.`);
      form.reset();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container content-section">
      <h1>Contacto</h1>
      <p>Envíanos tu consulta o propuesta de colaboración.</p>
      <form className="simple-form" onSubmit={submit}>
        <label htmlFor="nombre-contacto">Nombre completo</label>
        <input id="nombre-contacto" name="nombre_completo" autoComplete="name" required />
        <label htmlFor="correo-contacto">Correo electrónico</label>
        <input id="correo-contacto" name="email" type="email" autoComplete="email" required />
        <label htmlFor="telefono-contacto">Teléfono (opcional)</label>
        <input id="telefono-contacto" name="telefono" type="tel" autoComplete="tel" />
        <label htmlFor="organizacion-contacto">Organización (opcional)</label>
        <input id="organizacion-contacto" name="organizacion" autoComplete="organization" />
        <label htmlFor="tipo-colaboracion">Tipo de colaboración</label>
        <select id="tipo-colaboracion" name="tipo_colaboracion" required defaultValue="">
          <option value="" disabled>Selecciona una opción</option>
          {collaborationTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <label htmlFor="mensaje-contacto">Mensaje (opcional)</label>
        <textarea id="mensaje-contacto" name="mensaje" />
        <button className="btn-submit" type="submit" disabled={loading}>
          {loading ? 'Enviando…' : 'Enviar consulta'}
        </button>
        {error && <p className="error-msg" role="alert">{error}</p>}
        {success && <p className="form-feedback" role="status">{success}</p>}
      </form>
    </section>
  );
}
