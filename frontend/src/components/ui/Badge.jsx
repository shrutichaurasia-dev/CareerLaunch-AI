export default function Badge({ children, color = 'brand', className = '' }) {
  const colors = {
    brand:  'bg-brand-50  dark:bg-brand-900/30  text-brand-700  dark:text-brand-300',
    green:  'bg-green-50  dark:bg-green-900/30  text-green-700  dark:text-green-300',
    yellow: 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
    red:    'bg-red-50    dark:bg-red-900/30    text-red-700    dark:text-red-300',
    gray:   'bg-gray-100  dark:bg-gray-700      text-gray-600   dark:text-gray-300',
    purple: 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
    cyan:   'bg-cyan-50   dark:bg-cyan-900/30   text-cyan-700   dark:text-cyan-300',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors[color] ?? colors.gray} ${className}`}>
      {children}
    </span>
  )
}
