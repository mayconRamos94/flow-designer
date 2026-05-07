import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { FlowProvider } from './services/flowStore';
import Designer from './pages/Designer';

export default function App() {
  return (
    <FlowProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { fontFamily: 'Inter, sans-serif', fontSize: 13, background: '#1a1a28', color: '#f0f0f8', border: '1px solid rgba(255,255,255,0.1)' }
        }} />
        <Routes>
          <Route path="/" element={<Designer />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </FlowProvider>
  );
}
