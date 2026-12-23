import { renderToString } from 'react-dom/server'
import App from './App'

/** The page as plain HTML, so it can be read before, or without, any JavaScript. */
export const render = () => renderToString(<App />)
