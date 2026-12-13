import { useContext } from 'react'
import { AppContext } from '../layouts/AppContext'

export const useApp = () => useContext(AppContext)