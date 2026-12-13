import { createContext } from 'react'

// openUpload(): open the upload modal. dataVersion: changes after any mutation so lists refetch.
export const AppContext = createContext({
  openUpload: () => {},
  dataVersion: 0,
  invalidate: () => {},
})