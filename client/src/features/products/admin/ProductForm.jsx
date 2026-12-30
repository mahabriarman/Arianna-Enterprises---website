import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../../components/common/Button.jsx'
import Input from '../../../components/common/Input.jsx'
import Textarea from '../../../components/common/Textarea.jsx'
import Card from '../../../components/common/Card.jsx'
import Alert from '../../../components/common/Alert.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import { createProduct, updateProduct } from '../services/productService.js'
import './Products.css'

function validate(data) {
  const errors = {}
  for (const key of ['name', 'category', 'description']) {
    if (!data[key]) errors[key] = 'This field cannot be blank.'
  }
  for (const key of ['sizes', 'colours']) {
    if (data[key].some((item) => !item))
      errors[key] = 'Enter comma-separated values without blank entries.'
  }
  if (!Number.isFinite(data.price) || data.price < 0)
    errors.price = 'Enter a non-negative price.'
  if (!Number.isSafeInteger(data.stock) || data.stock < 0)
    errors.stock = 'Enter a non-negative whole number.'
  if (!/^https?:\/\//i.test(data.imageUrl) || !URL.canParse(data.imageUrl))
    errors.imageUrl = 'Enter a valid HTTP or HTTPS image URL.'
  return errors
}

export default function ProductForm({ product }) {
  const navigate = useNavigate()
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const form = new FormData(event.currentTarget)
    const value = (key) => form.get(key).trim()
    const options = (key) => {
      const text = value(key)
      // Preserve existing entries containing commas when editing other fields.
      if (product && text === product[key].join(', ')) return product[key]
      return text.split(',').map((item) => item.trim())
    }
    const data = {
      name: value('name'),
      category: value('category'),
      description: value('description'),
      price: event.currentTarget.elements.price.valueAsNumber,
      stock: event.currentTarget.elements.stock.valueAsNumber,
      sizes: options('sizes'),
      colours: options('colours'),
      imageUrl: value('imageUrl'),
      isActive: form.has('isActive'),
    }
    const problems = validate(data)
    setErrors(problems)
    setError('')
    if (Object.keys(problems).length) return
    setSaving(true)
    try {
      if (product) {
        if (data.stock === product.stock) delete data.stock
        await updateProduct(product._id, data, product.stock)
      } else await createProduct(data)
      navigate('/admin/products', {
        replace: true,
        state: { message: product ? 'Product updated.' : 'Product created.' },
      })
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }
  const field = (name) => ({
    name,
    required: true,
    error: errors[name],
    defaultValue: Array.isArray(product?.[name])
      ? product[name].join(', ')
      : product?.[name],
  })
  return (
    <main className="admin-products product-editor">
      <PageHeader title={product ? 'Edit Product' : 'Add Product'} />
      <Card>
        <form noValidate onSubmit={submit}>
          <fieldset disabled={saving}>
            <Input label="Product name" {...field('name')} />
            <Input label="Category" {...field('category')} />
            <Textarea label="Description" {...field('description')} />
            <Input
              label="Price (INR)"
              type="number"
              min="0"
              step="any"
              {...field('price')}
            />
            <Input
              label="Stock quantity"
              type="number"
              min="0"
              step="1"
              {...field('stock')}
            />
            <Input
              label="Sizes"
              helperText="Separate sizes with commas, e.g. S, M, L"
              {...field('sizes')}
            />
            <Input
              label="Colours"
              helperText="Separate colours with commas, e.g. Red, Blue"
              {...field('colours')}
            />
            <Input label="Image URL" type="url" {...field('imageUrl')} />
            <label>
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={product?.isActive ?? true}
              />{' '}
              Active
            </label>
            {error && <Alert variant="danger">{error}</Alert>}
            <div className="product-actions">
              <Button type="submit" loading={saving}>
                {product ? 'Save changes' : 'Create product'}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/admin/products')}
              >
                Cancel
              </Button>
            </div>
          </fieldset>
        </form>
      </Card>
    </main>
  )
}
