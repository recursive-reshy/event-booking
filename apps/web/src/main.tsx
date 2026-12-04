import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { App } from './App'
import { createQueryClient } from './queryClient'
import { routes } from './routes'

const container = document.getElementById( 'root' )
if( !container ) {
  throw new Error( 'index.html has no #root element' )
}

const router = createBrowserRouter( routes )
const queryClient = createQueryClient()

createRoot( container ).render(
  <StrictMode>
    <App router={ router } queryClient={ queryClient } />
  </StrictMode>,
)
