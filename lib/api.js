// Small helpers shared by the API routes.

// Copies only the listed fields, so a request cannot set e.g. `role` or `_id`.
export function pick(source = {}, fields) {
  return Object.fromEntries(
    fields.filter((field) => source[field] !== undefined).map((field) => [field, source[field]])
  );
}

export function methodNotAllowed(res, allowed) {
  res.setHeader('Allow', allowed.join(', '));
  return res.status(405).json({ error: 'Método no permitido' });
}

// Maps Mongoose errors to a status code and a message that is safe to show.
export function sendError(res, error) {
  if (error?.name === 'ValidationError') {
    const message = Object.values(error.errors).map((e) => e.message).join('. ');
    return res.status(400).json({ error: message });
  }
  if (error?.name === 'CastError') {
    return res.status(400).json({ error: 'Identificador no válido' });
  }
  if (error?.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || 'valor';
    return res.status(409).json({ error: `Ya existe una cuenta con ese ${field}` });
  }
  console.error(error);
  return res.status(500).json({ error: 'Error interno del servidor' });
}
