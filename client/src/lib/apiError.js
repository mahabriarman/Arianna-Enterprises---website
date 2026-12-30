function normalizeApiError(error) {
  if (error.response) {
    return {
      message:
        error.response.data?.message || 'Something went wrong on the server.',
      status: error.response.status,
      code: error.response.data?.code || 'API_ERROR',
      errors: Array.isArray(error.response.data?.errors)
        ? error.response.data.errors
        : [],
    }
  }

  if (error.request) {
    return {
      message: 'Unable to connect to the server. Please try again.',
      status: null,
      code: 'NETWORK_ERROR',
    }
  }

  return {
    message: error.message || 'An unexpected error occurred.',
    status: null,
    code: 'UNKNOWN_ERROR',
  }
}

export default normalizeApiError
