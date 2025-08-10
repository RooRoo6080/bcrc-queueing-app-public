import { createTheme } from '@mui/material/styles'
import { blue, yellow } from '@mui/material/colors'

// https://mui.com/customization/theming/#themes

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#1261cb',
      dark: '#1261cb',
      contrastText: '#fff'
    },
    secondary: {
      main: '#fcaf40',
      dark: '#fcaf40',
      contrastText: '#000'
    }
  },
  typography: {
    fontFamily: 'Montserrat, sans-serif'
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        colorDefault: {
          backgroundColor: '#303030' // Darker background for dark mode
        }
      }
    }
  }
})

export default theme
