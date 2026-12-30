import { useState } from 'react'
import Input from './common/Input.jsx'
import Select from './common/Select.jsx'
import Button from './common/Button.jsx'

const blank = {
  label: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
}

const indianCities = [
  'Agra',
  'Ahmedabad',
  'Ajmer',
  'Aligarh',
  'Amritsar',
  'Aurangabad',
  'Bengaluru',
  'Bhopal',
  'Bhubaneswar',
  'Bikaner',
  'Chandigarh',
  'Chennai',
  'Coimbatore',
  'Cuttack',
  'Dehradun',
  'Delhi',
  'Dhanbad',
  'Faridabad',
  'Ghaziabad',
  'Gorakhpur',
  'Guntur',
  'Gurugram',
  'Guwahati',
  'Gwalior',
  'Howrah',
  'Hyderabad',
  'Indore',
  'Jabalpur',
  'Jaipur',
  'Jalandhar',
  'Jammu',
  'Jamshedpur',
  'Jodhpur',
  'Kanpur',
  'Kochi',
  'Kolhapur',
  'Kolkata',
  'Kota',
  'Lucknow',
  'Ludhiana',
  'Madurai',
  'Mangaluru',
  'Meerut',
  'Mumbai',
  'Mysuru',
  'Nagpur',
  'Nashik',
  'Navi Mumbai',
  'Noida',
  'Patna',
  'Pune',
  'Prayagraj',
  'Raipur',
  'Rajkot',
  'Ranchi',
  'Saharanpur',
  'Salem',
  'Siliguri',
  'Srinagar',
  'Surat',
  'Thane',
  'Thiruvananthapuram',
  'Tiruchirappalli',
  'Udaipur',
  'Ujjain',
  'Vadodara',
  'Varanasi',
  'Vijayawada',
  'Visakhapatnam',
]

const cityOptions = indianCities
  .sort((a, b) => a.localeCompare(b))
  .map((city) => ({ value: city, label: city }))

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
        <Input
          name="label"
          label="Label"
          value={values.label}
          onChange={(event) =>
            setValues({ ...values, label: event.target.value })
          }
          maxLength={50}
          disabled={saving}
        />

        <Input
          name="line1"
          label="Street address"
          value={values.line1}
          onChange={(event) =>
            setValues({ ...values, line1: event.target.value })
          }
          required
          maxLength={200}
          disabled={saving}
        />

        <Input
          name="line2"
          label="Apartment or suite"
          value={values.line2}
          onChange={(event) =>
            setValues({ ...values, line2: event.target.value })
          }
          maxLength={200}
          disabled={saving}
        />

        <Select
          name="city"
          label="City"
          value={values.city}
          onChange={(event) =>
            setValues({ ...values, city: event.target.value })
          }
          options={cityOptions}
          placeholder="Select your city"
          required
          disabled={saving}
        />

        <Input
          name="state"
          label="State"
          value={values.state}
          onChange={(event) =>
            setValues({ ...values, state: event.target.value })
          }
          required
          maxLength={100}
          disabled={saving}
        />

        <Input
          name="postalCode"
          label="Postal code"
          value={values.postalCode}
          onChange={(event) =>
            setValues({ ...values, postalCode: event.target.value })
          }
          required
          maxLength={20}
          disabled={saving}
        />

        <Select
          name="country"
          label="Country"
          value="India"
          options={[{ value: 'India', label: 'India' }]}
          placeholder="Select country"
          required
          disabled={saving}
        />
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
