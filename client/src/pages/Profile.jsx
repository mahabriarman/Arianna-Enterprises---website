import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/authContext.js'
import Alert from '../components/common/Alert.jsx'
import Button from '../components/common/Button.jsx'
import Card from '../components/common/Card.jsx'
import Input from '../components/common/Input.jsx'
import ConfirmationDialog from '../components/common/ConfirmationDialog.jsx'
import AddressForm from '../components/AddressForm.jsx'
import * as userService from '../services/userService.js'
import './Profile.css'

function Profile() {
  const { updateUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({ name: '', phone: '' })
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([userService.getProfile(), userService.getAddresses()])
      .then(([user, list]) => {
        if (!active) return
        setProfile(user)
        setForm({ name: user.name, phone: user.phone || '' })
        setAddresses(list)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load your profile')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const saveProfile = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    const phone = form.phone.trim()
    const normalizedPhone = phone.replace(/[\s()-]/g, '')
    const mobileNumber = normalizedPhone.startsWith('+91')
      ? normalizedPhone.slice(3)
      : normalizedPhone

    if (phone && !/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError('Phone number must contain exactly 10 valid digits')
      return
    }

    setBusy(true)
    try {
      const updated = await userService.updateProfile({
        name: form.name,
        phone: form.phone,
      })
      setProfile(updated)
      setForm({ name: updated.name, phone: updated.phone || '' })
      updateUser(updated)
      setMessage('Profile updated')
    } catch (err) {
      setError(err.message || 'Unable to update your profile')
    } finally {
      setBusy(false)
    }
  }

  const saveAddress = async (values) => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      let saved
      if (editing === 'new') {
        saved = await userService.addAddress(values)
        setAddresses((current) => [
          ...current.map((item) => ({
            ...item,
            isDefault: saved.isDefault ? false : item.isDefault,
          })),
          saved,
        ])
      } else {
        saved = await userService.updateAddress(editing, values)
        setAddresses((current) =>
          current.map((item) =>
            item._id === editing
              ? saved
              : {
                  ...item,
                  isDefault: saved.isDefault ? false : item.isDefault,
                },
          ),
        )
      }
      setEditing(null)
      setMessage('Address saved')
    } finally {
      setBusy(false)
    }
  }

  const removeAddress = async () => {
    setBusy(true)
    setError('')
    try {
      setAddresses(await userService.deleteAddress(deleting))
      setDeleting(null)
      setMessage('Address deleted')
    } catch (err) {
      setError(err.message || 'Unable to delete the address')
    } finally {
      setBusy(false)
    }
  }

  const setDefault = async (id) => {
    setBusy(true)
    setError('')
    try {
      const saved = await userService.updateAddress(id, { isDefault: true })
      setAddresses((current) =>
        current.map((item) =>
          item._id === id ? saved : { ...item, isDefault: false },
        ),
      )
      setMessage('Default address updated')
    } catch (err) {
      setError(err.message || 'Unable to set the default address')
    } finally {
      setBusy(false)
    }
  }

  if (loading)
    return (
      <main className="container profile-page">
        <p>Loading your profile...</p>
      </main>
    )

  if (!profile)
    return (
      <main className="container profile-page">
        <Alert variant="danger">{error || 'Unable to load your profile'}</Alert>
      </main>
    )

  return (
    <main className="container profile-page">
      <div className="profile-heading">
        <div>
          <Link to="/">Home</Link>
          <h1>My profile</h1>
        </div>
      </div>
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {message && (
        <Alert variant="success" dismissible onClose={() => setMessage('')}>
          {message}
        </Alert>
      )}
      {profile && (
        <Card title="Personal details">
          <form onSubmit={saveProfile} className="profile-form">
            <p>Email: {profile.email}</p>
            <Input
              name="name"
              label="Name"
              value={form.name}
              required
              maxLength={100}
              disabled={busy}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
            />
            <Input
              name="phone"
              label="Phone number"
              type="tel"
              value={form.phone}
              maxLength={16}
              placeholder="9876543210 or +91 9876543210"
              disabled={busy}
              onChange={(event) =>
                setForm({ ...form, phone: event.target.value })
              }
            />
            <Button type="submit" loading={busy}>
              Save profile
            </Button>
          </form>
        </Card>
      )}
      <section
        className="profile-addresses"
        aria-labelledby="addresses-heading"
      >
        <div className="profile-heading">
          <h2 id="addresses-heading">Delivery addresses</h2>
          {editing === null && (
            <Button onClick={() => setEditing('new')} disabled={busy}>
              Add address
            </Button>
          )}
        </div>
        {editing !== null && (
          <Card title={editing === 'new' ? 'Add address' : 'Edit address'}>
            <AddressForm
              key={editing}
              initialValue={addresses.find((item) => item._id === editing)}
              onSave={saveAddress}
              onCancel={() => setEditing(null)}
              saving={busy}
            />
          </Card>
        )}
        {addresses.length === 0 && <p>No delivery addresses yet.</p>}
        <div className="profile-address-list">
          {addresses.map((address) => (
            <Card key={address._id} title={address.label || 'Address'}>
              {address.isDefault && (
                <strong className="profile-default">Default address</strong>
              )}
              <p>
                {address.line1}
                {address.line2 && `, ${address.line2}`}
                <br />
                {address.city}, {address.state} {address.postalCode}
                <br />
                {address.country}
              </p>
              <div className="profile-actions">
                {!address.isDefault && (
                  <Button
                    variant="outline"
                    onClick={() => setDefault(address._id)}
                    disabled={busy || editing !== null}
                  >
                    Make default
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => setEditing(address._id)}
                  disabled={busy || editing !== null}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setDeleting(address._id)}
                  disabled={busy || editing !== null}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
      <ConfirmationDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={removeAddress}
        title="Delete address?"
        message="This address will be removed from your account."
        confirmText="Delete"
        loading={busy}
      />
    </main>
  )
}

export default Profile
