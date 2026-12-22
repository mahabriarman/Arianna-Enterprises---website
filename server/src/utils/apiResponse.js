class ApiResponse {
  constructor(statusCode, message, data = null, pagination = null) {
    this.success = statusCode >= 200 && statusCode < 300
    this.message = message
    this.data = data
    this.pagination = pagination
  }
}

export default ApiResponse
