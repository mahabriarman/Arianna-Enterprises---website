import { createContext, useContext, useEffect, useState, useRef } from 'react'
import { useMatch } from 'react-router-dom'
import { getCart } from '../services/cartService.js'

export const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

export function useCartState(customer) {
  const [cart, setCart] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const version = useRef(0)
  const cartRoute = useMatch('/customer/cart')
  const checkoutRoute = useMatch('/customer/checkout')
  const cartView = (cartRoute ?? checkoutRoute)?.pathname

  useEffect(() => {
    if (!customer) return
    let active = true
    const started = version.current
    getCart()
      .then((data) => {
        // An add request can finish before this initial read.
        if (active && started === version.current) {
          setCart(data)
          setLoadError('')
        }
      })
      .catch((err) => {
        if (active && started === version.current) {
          setLoadError(err.message)
          setCart(null)
        }
      })
    return () => {
      active = false
    }
  }, [customer, cartView])

  async function changeCart(operation) {
    if (pending.current) return false
    pending.current = true
    setBusy(true)
    try {
      const updated = await operation()
      version.current++
      setCart(updated)
      setLoadError('')
      return true
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return { cart, loadError, busy, changeCart }
}
