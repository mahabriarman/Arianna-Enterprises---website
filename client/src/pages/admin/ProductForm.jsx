import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/common/Button.jsx'
import Input from '../../components/common/Input.jsx'
import Textarea from '../../components/common/Textarea.jsx'
import Card from '../../components/common/Card.jsx'
import Alert from '../../components/common/Alert.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { createProduct, updateProduct } from '../../services/productService.js'
import './Products.css'

const availableSizes = ['S', 'M', 'L', 'XL', 'XXL']

function validate(data) {
  const errors = {}

  for (const key of ['name', 'category', 'description']) {
    if (!data[key]) errors[key] = 'This field cannot be blank.'
  }

  if (data.sizes.length === 0) {
    errors.sizes = 'Select at least one size.'
  }

  for (const key of ['sizes', 'colours']) {
    if (data[key].some((item) => !item)) {
      errors[key] = 'Enter valid values without blank entries.'
    }
  }

  if (!Number.isFinite(data.price) || data.price < 0) {
    errors.price = 'Enter a non-negative price.'
  }

  if (!Number.isSafeInteger(data.stock) || data.stock < 0) {
    errors.stock = 'Enter a non-negative whole number.'
  }

  if (!/^https?:\/\//i.test(data.imageUrl) || !URL.canParse(data.imageUrl)) {
    errors.imageUrl = 'Enter a valid HTTP or HTTPS image URL.'
  }

  return errors
}

export default function ProductForm({ product }) {
  const navigate = useNavigate()
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const sizeOptions = [
    ...new Set([...availableSizes, ...(product?.sizes ?? [])]),
  ]

  async function submit(event) {
    event.preventDefault()

    if (saving) return

    const form = new FormData(event.currentTarget)
    const value = (key) => form.get(key).trim()

    const coloursText = value('colours')
    const colours =
      product && coloursText === product.colours.join(', ')
        ? product.colours
        : coloursText.split(',').map((item) => item.trim())

    const data = {
      name: value('name'),
      category: value('category'),
      description: value('description'),
      price: event.currentTarget.elements.price.valueAsNumber,
      stock: event.currentTarget.elements.stock.valueAsNumber,
      sizes: form.getAll('sizes'),
      colours,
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
        await updateProduct(product._id, data)
      } else {
        await createProduct(data)
      }

      navigate('/admin/products', {
        replace: true,
        state: {
          message: product ? 'Product updated.' : 'Product created.',
        },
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

            <div className="product-size-field">
              <span className="product-size-label">Sizes</span>

              <div className="product-size-options">
                {sizeOptions.map((size) => (
                  <label key={size} className="product-size-option">
                    <input
                      type="checkbox"
                      name="sizes"
                      value={size}
                      defaultChecked={product?.sizes?.includes(size) ?? false}
                    />
                    <span>{size}</span>
                  </label>
                ))}
              </div>

              {errors.sizes && (
                <span className="product-size-error" role="alert">
                  {errors.sizes}
                </span>
              )}
            </div>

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
