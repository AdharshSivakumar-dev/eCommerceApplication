import { createTheme, alpha } from '@mui/material/styles';

const NAGARI_BLUE = '#2997ff';
const NAGARI_GREEN = '#30d158';
const NAGARI_RED = '#ff453a';
const NAGARI_YELLOW = '#ffd60a';
const NAGARI_PURPLE = '#bf5af2';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: NAGARI_BLUE,
      contrastText: '#ffffff',
    },
    secondary: {
      main: NAGARI_GREEN,
    },
    error: {
      main: NAGARI_RED,
    },
    warning: {
      main: NAGARI_YELLOW,
    },
    info: {
      main: NAGARI_BLUE,
    },
    success: {
      main: NAGARI_GREEN,
    },
    background: {
      default: '#000000',
      paper: 'rgba(25, 25, 25, 0.4)',
    },
    text: {
      primary: '#ffffff',
      secondary: 'rgba(255, 255, 255, 0.6)',
    },
  },
  shape: {
    borderRadius: 24,
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"SF Pro Display"',
      '"Outfit"',
      '"Inter"',
      'sans-serif',
    ].join(','),
    h1: { fontWeight: 800, letterSpacing: '-0.04em' },
    h2: { fontWeight: 800, letterSpacing: '-0.03em' },
    h3: { fontWeight: 700, letterSpacing: '-0.02em' },
    h4: { fontWeight: 700, letterSpacing: '-0.01em' },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#000000',
          color: '#ffffff',
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': {
            width: '6px',
            height: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            borderRadius: '10px',
            border: '1px solid rgba(0,0,0,0.8)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: 'rgba(25, 25, 25, 0.4)',
          backdropFilter: 'blur(50px) saturate(200%)',
          WebkitBackdropFilter: 'blur(50px) saturate(200%)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 32,
          boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.5)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 9999,
          padding: '12px 28px',
          fontSize: '15px',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: `0 8px 24px ${alpha(NAGARI_BLUE, 0.2)}`,
          },
          '&:active': {
            transform: 'scale(0.97)',
          },
        },
        containedPrimary: {
          background: `linear-gradient(180deg, ${NAGARI_BLUE} 0%, #0071e3 100%)`,
          boxShadow: `0 4px 16px ${alpha(NAGARI_BLUE, 0.3)}`,
          border: '1px solid rgba(0,0,0,0.1)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 20,
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            transition: 'all 0.2s ease-in-out',
            '& fieldset': {
              borderColor: 'rgba(255, 255, 255, 0.1)',
            },
            '&:hover fieldset': {
              borderColor: 'rgba(255, 255, 255, 0.2)',
            },
            '&.Mui-focused': {
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              '& fieldset': {
                borderColor: NAGARI_BLUE,
                borderWidth: '1px',
                boxShadow: `0 0 0 3px ${alpha(NAGARI_BLUE, 0.2)}`,
              },
            },
          },
        },
      },
    },
  },
});
