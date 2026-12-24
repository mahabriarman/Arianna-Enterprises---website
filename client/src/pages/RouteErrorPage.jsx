import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

function RouteErrorPage() {
  const error = useRouteError()

  const message = isRouteErrorResponse(error)
    ? error.statusText || 'Something went wrong.'
    : error instanceof Error
      ? error.message
      : 'An unexpected error occurred.'

  return (
    <main>
      <h1>Something went wrong!</h1>
      <p>{message}</p>
    </main>
  )
}

export default RouteErrorPage
