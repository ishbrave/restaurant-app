import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock3, CreditCard, Flame, MapPin, Phone, Star } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { paymentService, orderService } from '../services/api';
import { formatCurrency } from '../utils/currency';

export default function Payment() {
  const [formData, setFormData] = useState({
    cardholder: '',
    cardNumber: '',
    expiry: '',
    momoNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { cartItems, total, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const isValidExpiry = (expiry) => {
    const [dayStr, monthStr, yearStr] = expiry.split('/');
    if (!dayStr || !monthStr || !yearStr || dayStr.length !== 2 || monthStr.length !== 2 || yearStr.length !== 4) {
      return false;
    }

    const day = Number(dayStr);
    const month = Number(monthStr);
    const year = Number(yearStr);
    const now = new Date();
    const currentYear = now.getFullYear();

    if (!(month >= 1 && month <= 12)) return false;
    if (year !== currentYear) return false;

    const expiryDate = new Date(year, month - 1, day);
    if (
      Number.isNaN(expiryDate.getTime()) ||
      expiryDate.getFullYear() !== year ||
      expiryDate.getMonth() !== month - 1 ||
      expiryDate.getDate() !== day
    ) {
      return false;
    }

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return expiryDate >= today;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === 'cardNumber') {
      formattedValue = value
        .replace(/\D/g, '')
        .replace(/(\d{4})(?=\d)/g, '$1 ')
        .slice(0, 19);
    } else if (name === 'expiry') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 8);
      let nextDigits = '';

      for (let index = 0; index < digitsOnly.length; index += 1) {
        const candidate = nextDigits + digitsOnly[index];

        if (candidate.length === 2) {
          const day = Number(candidate);
          if (day < 1 || day > 31) break;
        }

        if (candidate.length === 4) {
          const month = Number(candidate.slice(2, 4));
          if (month < 1 || month > 12) break;
        }

        if (candidate.length >= 5) {
          const currentYear = String(new Date().getFullYear());
          const yearPrefix = candidate.slice(4);
          if (!currentYear.startsWith(yearPrefix)) break;
        }

        nextDigits = candidate;
      }

      formattedValue = nextDigits;

      if (formattedValue.length > 2) {
        formattedValue = `${formattedValue.slice(0, 2)}/${formattedValue.slice(2)}`;
      }
      if (formattedValue.length > 5) {
        formattedValue = `${formattedValue.slice(0, 5)}/${formattedValue.slice(5)}`;
      }
    } else if (name === 'momoNumber') {
      formattedValue = value.replace(/\D/g, '').slice(0, 10);
    }

    setFormData({ ...formData, [name]: formattedValue });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const cleanCardNumber = formData.cardNumber.replace(/\s/g, '');
    const hasCard = cleanCardNumber.length === 16 && formData.expiry.length === 10 && isValidExpiry(formData.expiry);
    const hasMomo = formData.momoNumber.length === 10;

    if (!hasCard && !hasMomo) {
      setError('Please enter either valid card details or a valid mobile money number to continue.');
      setLoading(false);
      return;
    }

    const paymentMethod = hasMomo && !hasCard ? 'online' : 'card';

    try {
      const orderItems = cartItems.map(item => ({
        itemId: item._id,
        quantity: item.quantity,
      }));

      const orderResponse = await orderService.createOrder(orderItems);
      const orderId = orderResponse.data._id;

      await paymentService.createPayment(orderId, total, paymentMethod);

      clearCart();
      navigate('/order-success', { state: { orderId, amount: total } });
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen overflow-hidden bg-slate-950">
        <div className="relative isolate">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,146,60,0.35),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(251,191,36,0.18),_transparent_28%),linear-gradient(135deg,_#0f172a_0%,_#111827_45%,_#1f2937_100%)]" />
          <div className="absolute left-[-10%] top-20 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="absolute bottom-10 right-[-5%] h-80 w-80 rounded-full bg-amber-300/10 blur-3xl" />

          <div className="relative mx-auto flex min-h-screen max-w-7xl items-center px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid w-full gap-8 lg:grid-cols-[1.15fr_0.85fr]">
              <section className="rounded-[2rem] border border-white/10 bg-white/8 p-8 text-white shadow-2xl shadow-black/30 backdrop-blur md:p-12">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-300/30 bg-orange-400/10 px-4 py-2 text-sm font-semibold text-orange-100">
                  <Star className="h-4 w-4 text-orange-300" />
                  Welcome to Foodie
                </div>

                <h1 className="max-w-2xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                  Your cart is empty, but the table is still waiting for you.
                </h1>

                <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200">
                  Discover chef-crafted comfort food, vibrant flavors, and fast delivery from Foodie.
                  We made this space feel like a warm restaurant welcome, so customers land on
                  something beautiful instead of a blank empty state.
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <button
                    onClick={() => navigate('/')}
                    className="inline-flex items-center justify-center rounded-full bg-orange-500 px-8 py-4 text-base font-bold text-white shadow-lg shadow-orange-900/30 transition hover:bg-orange-400"
                  >
                    Back to Menu
                  </button>
                  <div className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-5 py-4 text-sm text-slate-200">
                    Freshly prepared favorites, ready when you are
                  </div>
                </div>

                <div className="mt-10 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <Flame className="mb-4 h-6 w-6 text-orange-300" />
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-200">Signature Taste</p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      Burgers, pizza, seafood, desserts, and more made to feel indulgent and memorable.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <Clock3 className="mb-4 h-6 w-6 text-orange-300" />
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-200">Open Daily</p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      Serving lunch and dinner with quick prep and delivery-friendly ordering.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <Phone className="mb-4 h-6 w-6 text-orange-300" />
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-200">Customer Care</p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      Friendly support, smooth checkout, and a simple path back to the menu anytime.
                    </p>
                  </div>
                </div>
              </section>

              <aside className="rounded-[2rem] border border-orange-200/20 bg-gradient-to-br from-orange-100 via-amber-50 to-white p-8 shadow-2xl shadow-black/20 md:p-10">
                <div className="rounded-[1.5rem] bg-slate-950 p-6 text-white">
                  <p className="text-sm font-semibold uppercase tracking-[0.25em] text-orange-300">
                    Restaurant Info
                  </p>
                  <h2 className="mt-3 text-3xl font-black text-white">Foodie Kitchen & Delivery</h2>
                  <p className="mt-4 leading-7 text-slate-300">
                    Built for customers who want restaurant-quality meals with a clean, easy ordering
                    experience. Browse the menu, add your favorites, and head back here when your cart is ready.
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
                    <div className="flex items-start gap-4">
                      <MapPin className="mt-1 h-5 w-5 text-orange-500" />
                      <div>
                        <p className="font-semibold text-slate-900">Serving your area</p>
                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          Fast doorstep delivery and easy pickup flow for hungry customers on the go.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
                    <div className="flex items-start gap-4">
                      <Clock3 className="mt-1 h-5 w-5 text-orange-500" />
                      <div>
                        <p className="font-semibold text-slate-900">Hours that fit real life</p>
                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          Midday cravings, family dinner, or a late bite. Foodie is designed to feel ready whenever you are.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 p-6 text-white shadow-lg">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-100">Why customers stay</p>
                    <p className="mt-3 text-2xl font-black">Big flavor, simple ordering, beautiful experience.</p>
                    <p className="mt-3 text-sm leading-6 text-orange-50">
                      The menu button below takes customers straight back to browsing, exactly like before.
                    </p>
                    <button
                      onClick={() => navigate('/')}
                      className="mt-5 inline-flex items-center justify-center rounded-full bg-white px-6 py-3 font-bold text-orange-600 transition hover:bg-orange-50"
                    >
                      Go to Menu
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
              <CreditCard className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
          </div>

          <div className="bg-orange-50 p-4 rounded-lg mb-6">
            <p className="text-gray-700 font-medium">Amount to Pay</p>
            <p className="text-3xl font-bold text-orange-600">{formatCurrency(total)}</p>
            <p className="text-xs text-gray-500 mt-1">All amounts are shown in Rwandan Francs.</p>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handlePayment} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cardholder Name
              </label>
              <input
                type="text"
                name="cardholder"
                value={formData.cardholder}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>
            <p className="text-xs text-gray-500">
              Pay by card or mobile money. Fill only one option.
            </p>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Card Number
              </label>
              <input
                type="text"
                name="cardNumber"
                value={formData.cardNumber}
                onChange={handleChange}
                placeholder="1234 5678 9012 3456"
                inputMode="numeric"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                maxLength="19"
              />
              <p className="text-xs text-gray-500 mt-1">16 digits (auto-formatted)</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expiry Date
                </label>
                <input
                  type="text"
                  name="expiry"
                  value={formData.expiry}
                  onChange={handleChange}
                  placeholder={`DD/MM/${new Date().getFullYear()}`}
                  inputMode="numeric"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                  maxLength="10"
                />
                <p className="text-xs text-gray-500 mt-1">Use a real date in the current year only</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Money Number
                </label>
                <input
                  type="text"
                  name="momoNumber"
                  value={formData.momoNumber}
                  onChange={handleChange}
                  placeholder="e.g. 0123456789"
                  inputMode="numeric"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                  maxLength="10"
                />
                <p className="text-xs text-gray-500 mt-1">10-digit MTN or Airtel Money number</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg transition disabled:opacity-50"
            >
              {loading ? 'Confirming payment...' : `Pay ${formatCurrency(total)}`}
            </button>
          </form>

          <p className="text-center text-gray-600 text-sm mt-4">
            This is a demo checkout form. No real payment will be processed.
          </p>
        </div>
      </div>
    </div>
  );
}
