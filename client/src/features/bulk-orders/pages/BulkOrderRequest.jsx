import { useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import Alert from '../../../components/common/Alert.jsx'
import Button from '../../../components/common/Button.jsx'
import Card from '../../../components/common/Card.jsx'
import Input from '../../../components/common/Input.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import Select from '../../../components/common/Select.jsx'
import Textarea from '../../../components/common/Textarea.jsx'
import { useAuth } from '../../auth/context/authContext.js'
import useCatalogue from '../../products/hooks/useCatalogue.js'
import { submitBulkOrder } from '../services/bulkOrderService.js'
import { bulkOrderValues, bulkTextLimits } from '../utils/bulkOrderForm.js'
import '../styles/BulkOrders.css'

const enquiryFields = {
  productId: '',
  productName: '',
  quantity: '',
  sizeRequirements: '',
  colourRequirements: '',
}

export default function BulkOrderRequest() {
  const { user } = useAuth()
  if (user?.role !== 'customer') return <Navigate to="/" replace />
  return <BulkOrderForm user={user} />
}

function BulkOrderForm({ user }) {
  const { data: products, error: catalogueError } = useCatalogue()
  const [fields, setFields] = useState({
    ...enquiryFields,
    name: user.name ?? '',
    email: user.email ?? '',
    phone: user.phone ?? '',
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const [loading, setLoading] = useState(false)
  const inFlight = useRef(false)

  function change(event) {
    const { name, value } = event.target
    setFields((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({
      ...current,
      [name]: '',
      ...(name === 'productId' && { productName: '' }),
    }))
    setReference('')
  }

  async function submit(event) {
    event.preventDefault()
    if (inFlight.current) return
    setReference('')
    setError('')
    const { errors: invalid, payload } = bulkOrderValues(fields)
    setErrors(invalid)
    if (Object.keys(invalid).length) return

    inFlight.current = true
    setLoading(true)
    try {
      const request = await submitBulkOrder(payload)
      setReference(request._id)
      setFields((current) => ({ ...current, ...enquiryFields }))
    } catch (failure) {
      setError(failure.message)
      setErrors(
        Object.fromEntries(
          (failure.errors ?? []).map(({ field, message }) => [field, message]),
        ),
      )
    } finally {
      inFlight.current = false
      setLoading(false)
    }
  }

  function fieldProps(name) {
    return {
      name,
      value: fields[name],
      onChange: change,
      error: errors[name],
      maxLength: bulkTextLimits[name],
      required: true,
      disabled: loading,
    }
  }

  return (
    <main className="container bulk-orders-page">
      <PageHeader
        title="Bulk order request"
        description="Tell us what you need so we can contact you about your enquiry."
      />
      {reference && (
        <Alert variant="success">
          Request received. Your reference is {reference}.
        </Alert>
      )}
      {error && <Alert variant="danger">{error}</Alert>}
      <Card>
        <form className="bulk-order-form" onSubmit={submit} noValidate>
          <Select
            label="Catalogue product"
            name="productId"
            placeholder="Enter a product name instead"
            value={fields.productId}
            options={(products ?? []).map((product) => ({
              value: product._id,
              label: product.name,
            }))}
            error={errors.productId}
            helperText={
              catalogueError
                ? 'The catalogue is unavailable. Enter the product name below.'
                : undefined
            }
            onChange={change}
            disabled={loading}
          />
          {!fields.productId && (
            <Input label="Product name" {...fieldProps('productName')} />
          )}
          <Input
            label="Quantity"
            inputMode="numeric"
            {...fieldProps('quantity')}
          />
          <Textarea
            label="Size requirements"
            {...fieldProps('sizeRequirements')}
          />
          <Textarea
            label="Colour requirements"
            {...fieldProps('colourRequirements')}
          />
          <Input
            label="Customer name"
            autoComplete="name"
            {...fieldProps('name')}
          />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            {...fieldProps('email')}
          />
          <Input
            label="Phone"
            type="tel"
            autoComplete="tel"
            {...fieldProps('phone')}
          />
          <div className="bulk-order-actions">
            <Button type="submit" loading={loading}>
              Submit Request
            </Button>
          </div>
        </form>
      </Card>
    </main>
  )
}
