import { createTheme } from '@mui/material/styles';

const getNotionTheme = (mode: 'light' | 'dark') => createTheme({
  palette: {
    mode,
    // The sole driver for interaction (Tertiary in design.md)
    primary: {
      main: '#C26B5B',
      contrastText: '#FFFFFF',
    },
    // Borders, captions, metadata (Secondary in design.md)
    secondary: {
      main: '#8C877D',
      contrastText: '#FFFFFF',
    },
    text: {
      primary: mode === 'light' ? '#191918' : '#F7F6F3',
      secondary: '#8C877D',
    },
    background: {
      default: mode === 'light' ? '#F7F6F3' : '#191919', // Neutral
      paper: mode === 'light' ? '#FFFFFF' : '#252525',   // Surface
    },
    // Muted semantic colors to blend with the beige aesthetic
    success: {
      main: '#6B8E6B',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#9E3A3A',
      contrastText: '#FFFFFF',
    },
    warning: {
      main: '#D4A373',
      contrastText: mode === 'light' ? '#191918' : '#FFFFFF',
    },
    info: {
      main: '#6D8A96',
      contrastText: '#FFFFFF',
    },
  },
  typography: {
    fontFamily: '"Inter", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: '1.75rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h4: {
      fontSize: '1.25rem',
      fontWeight: 700,
      letterSpacing: '-0.01em',
    },
    h5: {
      fontSize: '1.125rem',
      fontWeight: 700,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 700,
    },
    body1: {
      fontSize: '0.95rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
    overline: {
      fontSize: '0.72rem', // label in design.md
      letterSpacing: '0.02em',
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 6, // md rounded in design.md
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6, // rounded.md
          boxShadow: 'none',
          padding: '8px 16px',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        containedPrimary: {
          padding: '12px 20px', // button-primary in design.md
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 10, // rounded.lg
          boxShadow: 'none',
          border: mode === 'light' ? '1px solid #E5E4E2' : '1px solid #333333',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none', // Flat on purpose
        },
        elevation1: {
          boxShadow: 'none',
          border: mode === 'light' ? '1px solid #E5E4E2' : '1px solid #333333',
        },
        elevation2: {
          boxShadow: 'none',
          border: mode === 'light' ? '1px solid #E5E4E2' : '1px solid #333333',
        },
        elevation3: {
          boxShadow: 'none',
          border: mode === 'light' ? '1px solid #E5E4E2' : '1px solid #333333',
        },
        elevation4: {
          boxShadow: 'none',
          border: mode === 'light' ? '1px solid #E5E4E2' : '1px solid #333333',
        },
        elevation8: {
          boxShadow: mode === 'light' ? '0 4px 12px rgba(0,0,0,0.05)' : '0 4px 12px rgba(0,0,0,0.4)',
          border: mode === 'light' ? '1px solid #E5E4E2' : '1px solid #333333',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 4, // rounded.sm
          fontWeight: 500,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          color: '#8C877D',
          borderBottom: mode === 'light' ? '1px solid #E5E4E2' : '1px solid #333333',
        },
        root: {
          borderBottom: mode === 'light' ? '1px solid #E5E4E2' : '1px solid #333333',
        },
      },
    },
  },
});

export default getNotionTheme;
