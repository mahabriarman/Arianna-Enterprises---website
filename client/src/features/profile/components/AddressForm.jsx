import { useState } from 'react'
import Input from '../../../components/common/Input.jsx'
import Button from '../../../components/common/Button.jsx'

const blank = {
  label: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  isDefault: false,
}

function AddressForm({ initialValue, onSave, onCancel, saving }) {
  const [values, setValues] = useState(
    Object.fromEntries(
      Object.keys(blank).map((key) => [key, initialValue?.[key] ?? blank[key]]),
    ),
  )
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const { isDefault, ...address } = values
      await onSave(initialValue ? address : { ...address, isDefault })
    } catch (err) {
      setError(err.message || 'Unable to save the address')
    }
  }

  return (
    <form onSubmit={submit} className="profile-form">
      <div className="profile-fields">
        {[
          ['label', 'Label', false, 50],
          ['line1', 'Street address', true, 200],
          ['line2', 'Apartment or suite', false, 200],
          ['city', 'City', true, 100],
          ['state', 'State', true, 100],
          ['postalCode', 'Postal code', true, 20],
          ['country', 'Country', true, 100],
        ].map(([field, label, required, maxLength]) => (
          <Input
            key={field}
            name={field}
            label={label}
            value={values[field]}
            onChange={(event) =>
              setValues({ ...values, [field]: event.target.value })
            }
            required={required}
            maxLength={maxLength}
            disabled={saving}
          />
        ))}
      </div>
      {!initialValue && (
        <label className="profile-checkbox">
          <input
            type="checkbox"
            checked={values.isDefault}
            disabled={saving}
            onChange={(event) =>
              setValues({ ...values, isDefault: event.target.checked })
            }
          />
          Set as default address
        </label>
      )}
      {error && (
        <p role="alert" className="common-form-error">
          {error}
        </p>
      )}
      <div className="profile-actions">
        <Button type="submit" loading={saving}>
          Save address
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

export default AddressForm
