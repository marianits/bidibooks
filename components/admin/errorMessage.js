// Turns an axios error into a message for the user.
export const errorMessage = (error) =>
  error?.response?.data?.error || 'Algo salió mal. Inténtalo de nuevo.';
