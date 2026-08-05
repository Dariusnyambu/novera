export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">
      <rect width="300" height="400" fill="#DAD5CC"/>
      <g fill="#B8B0A2">
        <path d="M120 160h60v10h-60z"/>
        <path d="M105 180h90l10 60H95z"/>
        <circle cx="150" cy="150" r="16"/>
      </g>
      <text x="150" y="250" font-family="sans-serif" font-size="12" fill="#8A8272" text-anchor="middle">
        No image yet
      </text>
    </svg>
  `)
