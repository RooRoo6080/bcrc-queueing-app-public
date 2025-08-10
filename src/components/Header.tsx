import { Button } from '@mui/material'
import { Link } from 'react-router-dom'
import routes from '../routes'
import AppBar from './AppBar'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { useState, useEffect } from 'react'

const Header = () => {
  const [user, setUser] = useState<any>(null)
  const auth = getAuth()

  useEffect(() => {
    onAuthStateChanged(auth, user => {
      if (user) {
        setUser(user)
      } else {
        setUser(null)
      }
    })
  }, [auth])

  return (
    <>
      <AppBar
        title='BCRC Queueing'
        actions={
          <Button
            color='primary'
            size='small'
            component={Link}
            to={routes.signin}
            variant='contained'
          >
            {user ? user.email : 'Sign In'}
          </Button>
        }
      />
    </>
  )
}

export default Header
