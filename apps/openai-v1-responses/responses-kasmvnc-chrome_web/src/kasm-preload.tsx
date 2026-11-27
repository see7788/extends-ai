import React from 'react'
import ReactDOM from 'react-dom/client'
import 'antd/dist/reset.css'
import App from './App'

document.documentElement.dataset.responsesKasm = 'true'
const style = document.createElement('link')
style.rel = 'stylesheet'
style.href = new URL('./App.css', import.meta.url).href
document.head.append(style)
const root = document.createElement('div')
root.id = 'responses-kasm-root'
Object.assign(root.style, {
  position: 'fixed',
  top: '0',
  right: '0',
  width: '420px',
  height: '100vh',
  zIndex: '2147483647',
  boxShadow: '0 0 24px rgba(0, 0, 0, .45)',
})
document.body.append(root)
ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
