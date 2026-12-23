/** The blocky Tasos as a small drawing, used as the logo. */
export default function Face({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <path d="M12 50h40l5 5v9H7v-9z" fill="#e4382b" />
      <path d="M10 18h44v29l-5 5H15l-5-5z" fill="#e9b48f" />
      <path d="M6 30h5v10H6zM53 30h5v10h-5z" fill="#dca27c" />
      <path d="M8 26V13l6-6h9l4-4h20l9 8v15h-4v-6H12v6z" fill="#2a1d18" />
      <path d="M18 26h10v3H18zM36 26h10v3H36z" fill="#2a1d18" />
      <path d="M20 31h6v9h-6zM38 31h6v9h-6z" fill="#22150f" />
      <path d="M24 32h2v3h-2zM42 32h2v3h-2z" fill="#fff" />
      <path d="M23 43h18l-3 6H26z" fill="#7c2a26" />
      <path d="M24.500 43h15l-1 2.500h-13z" fill="#fff" />
    </svg>
  )
}
