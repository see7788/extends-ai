import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AuthPage from './auth';
import TestChatGPT from './test-chatgtp-com';
import 'antd/dist/reset.css';

export default function WebchatCodexWeb() {
  return <BrowserRouter basename="/webchat-codex-honoweb">
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/test-chatgtp-com" element={<TestChatGPT />} />
    </Routes>
  </BrowserRouter>;
}

createRoot(document.getElementById('root')!).render(<WebchatCodexWeb />);