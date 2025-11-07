import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { paymentService } from '../services/api';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

const Premium = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpgrade = async () => {
    try {
      setLoading(true);
      setError('');

      const { sessionId } = await paymentService.createCheckoutSession();
      const stripe = await stripePromise;

      if (!stripe) {
        throw new Error('Stripe failed to load');
      }

      const { error: stripeError } = await stripe.redirectToCheckout({ sessionId });

      if (stripeError) {
        setError(stripeError.message || 'Payment failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to start checkout');
      console.error('Checkout error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Upgrade to Premium</h1>
            <p className="text-xl text-gray-600">
              Unlock exclusive features and take your experience to the next level
            </p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6 max-w-2xl mx-auto">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Free Plan */}
            <div className="bg-white p-8 rounded-lg shadow-md">
              <h2 className="text-2xl font-bold mb-4">Free Plan</h2>
              <p className="text-3xl font-bold text-gray-700 mb-6">
                $0<span className="text-lg font-normal">/month</span>
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Basic article management</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Up to 10 articles</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Email support</span>
                </li>
                <li className="flex items-start">
                  <span className="text-gray-400 mr-2">✗</span>
                  <span className="text-gray-500">Advanced analytics</span>
                </li>
                <li className="flex items-start">
                  <span className="text-gray-400 mr-2">✗</span>
                  <span className="text-gray-500">Priority support</span>
                </li>
                <li className="flex items-start">
                  <span className="text-gray-400 mr-2">✗</span>
                  <span className="text-gray-500">Custom branding</span>
                </li>
              </ul>
              <button
                disabled
                className="w-full bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold cursor-not-allowed"
              >
                Current Plan
              </button>
            </div>

            {/* Premium Plan */}
            <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white p-8 rounded-lg shadow-lg transform scale-105">
              <div className="bg-yellow-500 text-yellow-900 inline-block px-3 py-1 rounded-full text-sm font-semibold mb-4">
                RECOMMENDED
              </div>
              <h2 className="text-2xl font-bold mb-4">Premium Plan</h2>
              <p className="text-3xl font-bold mb-6">
                $29<span className="text-lg font-normal">/month</span>
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <span className="text-green-300 mr-2">✓</span>
                  <span>Unlimited articles</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-300 mr-2">✓</span>
                  <span>Advanced analytics</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-300 mr-2">✓</span>
                  <span>Priority support</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-300 mr-2">✓</span>
                  <span>Custom branding</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-300 mr-2">✓</span>
                  <span>Export to PDF</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-300 mr-2">✓</span>
                  <span>API access</span>
                </li>
              </ul>
              <button
                onClick={handleUpgrade}
                disabled={loading}
                className="w-full bg-white text-primary-600 py-3 rounded-lg font-semibold hover:bg-gray-100 transition disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Upgrade Now'}
              </button>
            </div>
          </div>

          <div className="bg-gray-100 p-8 rounded-lg">
            <h3 className="text-2xl font-bold mb-4 text-center">Frequently Asked Questions</h3>
            <div className="space-y-4">
              <details className="bg-white p-4 rounded-lg">
                <summary className="font-semibold cursor-pointer">
                  Can I cancel my subscription anytime?
                </summary>
                <p className="mt-2 text-gray-600">
                  Yes, you can cancel your subscription at any time from your account settings.
                  You'll continue to have access until the end of your billing period.
                </p>
              </details>
              <details className="bg-white p-4 rounded-lg">
                <summary className="font-semibold cursor-pointer">
                  What payment methods do you accept?
                </summary>
                <p className="mt-2 text-gray-600">
                  We accept all major credit cards (Visa, Mastercard, American Express) through
                  our secure Stripe payment processor.
                </p>
              </details>
              <details className="bg-white p-4 rounded-lg">
                <summary className="font-semibold cursor-pointer">
                  Is there a refund policy?
                </summary>
                <p className="mt-2 text-gray-600">
                  We offer a 30-day money-back guarantee. If you're not satisfied with Premium,
                  contact us within 30 days for a full refund.
                </p>
              </details>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Premium;
