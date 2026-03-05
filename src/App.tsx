import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Workout from './pages/Workout';
import Summary from './pages/Summary';

function App() {
    const initialOptions = {
        clientId: import.meta.env.VITE_PAYPAL_CLIENT_ID || "test",
        currency: "USD",
        intent: "capture",
    };

    return (
        <PayPalScriptProvider options={initialOptions}>
            <BrowserRouter>
                <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/workout" element={<Workout />} />
                        <Route path="/summary" element={<Summary />} />
                    </Routes>
                </div>
            </BrowserRouter>
        </PayPalScriptProvider>
    );
}

export default App;
