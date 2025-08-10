import { useState } from 'react'
import { Typography, TextField, Button, Alert } from '@mui/material'
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc, getFirestore } from 'firebase/firestore'
import AppBar from '../components/AppBar'
import routes from '../routes'
import Wrapper from '../components/Wrapper'

const SignUp = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [challongeApiKey, setChallongeApiKey] = useState('')
  const [error, setError] = useState('')

  const handleSignup = async () => {
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (!email || !password || !challongeApiKey) {
      setError('All fields are required')
      return
    }

    const auth = getAuth()
    const db = getFirestore()

    try {
      // Create the user auth account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )

      // Create the user document in Firestore with standardized field names.
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email,
        challonge_api_key: challongeApiKey, // updated key name
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })

      window.location.href = routes.home
    } catch (err) {
      console.error('Signup error:', err)
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('An unknown error occurred')
      }
    }
  }

  return (
    <>
      <AppBar title='Sign Up' linkBackTo={routes.signin} />
      <Wrapper>
        <Typography variant='h3'>Create Account</Typography>
        {error && <Alert severity='error'>{error}</Alert>}
        <TextField
          label='Email'
          type='email'
          value={email}
          onChange={e => setEmail(e.target.value)}
          fullWidth
          margin='normal'
        />
        <TextField
          label='Password'
          type='password'
          value={password}
          onChange={e => setPassword(e.target.value)}
          fullWidth
          margin='normal'
        />
        <TextField
          label='Confirm Password'
          type='password'
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          fullWidth
          margin='normal'
        />
        <TextField
          label='Challonge API Key'
          type='text'
          value={challongeApiKey}
          onChange={e => setChallongeApiKey(e.target.value)}
          fullWidth
          margin='normal'
        />
        <Button variant='contained' color='primary' onClick={handleSignup}>
          Create Account
        </Button>
      </Wrapper>
    </>
  )
}

export default SignUp
