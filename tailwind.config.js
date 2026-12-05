/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["class"],
    content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
  	extend: {
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)',
  			card: '28px',
  			panel: '22px',
  			control: '16px'
  		},
  		fontFamily: {
  			sans: [
  				'-apple-system',
  				'BlinkMacSystemFont',
  				'"PingFang SC"',
  				'"Hiragino Sans GB"',
  				'"Microsoft YaHei"',
  				'"Noto Sans SC"',
  				'system-ui',
  				'sans-serif'
  			],
  			display: ['"Iowan Old Style"', '"Palatino Linotype"', '"Songti SC"', '"STSong"', 'Georgia', 'serif']
  		},
  		boxShadow: {
  			card: '0 24px 48px -32px rgba(74, 46, 24, 0.45), 0 1px 0 rgba(255, 255, 255, 0.8) inset',
  			dock: '0 18px 36px -20px rgba(74, 46, 24, 0.45)',
  			pill: '0 8px 18px -10px rgba(47, 33, 25, 0.45)'
  		},
  		colors: {
  			paper: {
  				DEFAULT: '#FBF4E9',
  				deep: '#F4E7D6'
  			},
  			surface: {
  				DEFAULT: '#FFFDF9',
  				muted: '#F8F1E6'
  			},
  			ink: {
  				DEFAULT: '#2F2119',
  				soft: '#6A5546',
  				muted: '#7A6452'
  			},
  			clay: {
  				DEFAULT: '#B94E2A',
  				deep: '#8F3A1B',
  				soft: '#F8E3D6'
  			},
  			sage: {
  				DEFAULT: '#25695D',
  				soft: '#DDEFE8'
  			},
  			amber: {
  				DEFAULT: '#86531A',
  				soft: '#FBEFD9'
  			},
  			line: {
  				DEFAULT: '#EDE0D0',
  				strong: '#E0CDB8'
  			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			'color-1': 'hsl(var(--color-1))',
  			'color-2': 'hsl(var(--color-2))',
  			'color-3': 'hsl(var(--color-3))',
  			'color-4': 'hsl(var(--color-4))',
  			'color-5': 'hsl(var(--color-5))'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			rainbow: {
  				'0%': {
  					'background-position': '0%'
  				},
  				'100%': {
  					'background-position': '200%'
  				}
  			},
  			pulse: {
  				'0%, 100%': {
  					boxShadow: '0 0 0 0 var(--pulse-color)'
  				},
  				'50%': {
  					boxShadow: '0 0 0 8px var(--pulse-color)'
  				}
  			},
  			rippling: {
  				'0%': {
  					opacity: '1'
  				},
  				'100%': {
  					transform: 'scale(2)',
  					opacity: '0'
  				}
  			},
  			aurora: {
  				'0%': {
  					backgroundPosition: '0% 50%',
  					transform: 'rotate(-5deg) scale(0.9)'
  				},
  				'25%': {
  					backgroundPosition: '50% 100%',
  					transform: 'rotate(5deg) scale(1.1)'
  				},
  				'50%': {
  					backgroundPosition: '100% 50%',
  					transform: 'rotate(-3deg) scale(0.95)'
  				},
  				'75%': {
  					backgroundPosition: '50% 0%',
  					transform: 'rotate(3deg) scale(1.05)'
  				},
  				'100%': {
  					backgroundPosition: '0% 50%',
  					transform: 'rotate(-5deg) scale(0.9)'
  				}
  			},
  			'shiny-text': {
  				'0%, 90%, 100%': {
  					'background-position': 'calc(-100% - var(--shiny-width)) 0'
  				},
  				'30%, 60%': {
  					'background-position': 'calc(100% + var(--shiny-width)) 0'
  				}
  			},
  			shine: {
  				'0%': {
  					'background-position': '0% 0%'
  				},
  				'50%': {
  					'background-position': '100% 100%'
  				},
  				to: {
  					'background-position': '0% 0%'
  				}
  			},
  			'fade-up': {
  				from: {
  					opacity: '0',
  					transform: 'translateY(10px)'
  				},
  				to: {
  					opacity: '1',
  					transform: 'translateY(0)'
  				}
  			},
  			shimmer: {
  				'0%': {
  					'background-position': '-200% 0'
  				},
  				'100%': {
  					'background-position': '200% 0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'fade-up': 'fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
  			shimmer: 'shimmer 1.6s linear infinite',
  			rainbow: 'rainbow var(--speed, 2s) infinite linear',
  			pulse: 'pulse var(--duration) ease-out infinite',
  			rippling: 'rippling var(--duration) ease-out',
  			aurora: 'aurora 8s ease-in-out infinite alternate',
  			'shiny-text': 'shiny-text 8s infinite',
  			shine: 'shine var(--duration) infinite linear'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}

