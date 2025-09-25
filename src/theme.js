import { createTheme } from '@mantine/core';

// Euramax design system theme (Mantine v7)
export const theme = createTheme({
  colors: {
    euramax: [
      '#e6f5f1', '#ccebe3', '#99d7c8', '#66c3ad', '#33af92',
      '#009b77', '#00826e', '#00695b', '#005148', '#003936',
    ],
  },
  primaryColor: 'euramax',
  defaultRadius: 'md',
  fontFamily: `Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"`,
  headings: {
    fontWeight: '700',
  },
  components: {
    Button: {
      defaultProps: {
        radius: 'md',
        size: 'md',
      },
      styles: {
        root: {
          fontWeight: 700,
        },
      },
    },
    Paper: {
      defaultProps: {
        radius: 'lg',
        shadow: 'sm',
        p: 'lg',
      },
    },
    Container: {
      defaultProps: {
        size: 'md',
      },
    },
    TextInput: {
      defaultProps: {
        radius: 'md',
      },
    },
    Select: {
      defaultProps: {
        radius: 'md',
      },
    },
  },
});
