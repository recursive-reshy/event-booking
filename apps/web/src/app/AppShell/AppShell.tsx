import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Toolbar from '@mui/material/Toolbar'
import type { ReactElement } from 'react'
import { Link as RouterLink, Outlet } from 'react-router'
import { SessionNav } from '../SessionNav'

export function AppShell(): ReactElement {
  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Link component={ RouterLink } to="/" color="inherit" underline="none" variant="h6">
            Event Booking
          </Link>
          <Box component="nav" sx={ { ml: 'auto', display: 'flex', gap: 1 } }>
            <SessionNav />
          </Box>
        </Toolbar>
      </AppBar>
      <Container component="main" sx={ { py: 3 } }>
        <Outlet />
      </Container>
    </>
  )
}
