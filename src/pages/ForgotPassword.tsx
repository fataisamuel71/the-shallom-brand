import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResetRequest = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    const { error: resetError } =
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/admin/reset-password`
      });

    if (resetError) {
      setError(resetError.message);
      setLoading(false);
      return;
    }

    setMessage(
      "Password recovery instructions have been sent to your email. Please check your inbox."
    );

    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F0FA] px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[#571C7A]">
            Shallom Brand
          </h1>

          <p className="mt-2 text-gray-500">
            Reset Your Password
          </p>
        </div>

        <p className="mb-6 text-sm leading-6 text-gray-600">
          Enter your registered administrator email address.
          We will send you instructions to reset your password.
        </p>

        <form onSubmit={handleResetRequest} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8B5BA5]"
              placeholder="Enter your email"
            />
          </div>

          {message && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#571C7A] py-3 font-semibold text-white transition hover:bg-[#713A91] disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send Reset Instructions"}
          </button>

        </form>

        <Link
          to="/admin/login"
          className="mt-6 block text-center text-sm font-medium text-[#8B5BA5] hover:text-[#571C7A]"
        >
          ← Back to Admin Login
        </Link>

      </div>
    </div>
  );
}

export default ForgotPassword;