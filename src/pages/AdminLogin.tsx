import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "../lib/supabase";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password
      });

    if (loginError || !data.user) {
      setError(loginError?.message || "Login failed.");
      setLoading(false);
      return;
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("role")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (adminError || !admin) {
      await supabase.auth.signOut();
      setError("You are not authorized to access the admin dashboard.");
      setLoading(false);
      return;
    }

    navigate("/admin");
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F0FA] px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl sm:p-8">
<div className="mb-4">
  <button
    type="button"
    onClick={() => navigate("/")}
    className="flex items-center gap-2 rounded-md text-sm font-medium text-[#8B5BA5] transition hover:text-[#571C7A] focus:outline-none focus:ring-2 focus:ring-[#8B5BA5] focus:ring-offset-2"
  >
    <span className="text-2xl">←</span>
    Back to Home
  </button>
</div>
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-[#571C7A] sm:text-3xl">
            Shallom Brand
          </h1>

          <p className="mt-2 text-gray-500">
            Administrator Login
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

         {/* Email Address */}
<div>
  <label className="mb-2 block text-sm font-medium text-gray-700">
    Email Address
  </label>

  <input
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    required
className="w-full min-w-0 rounded-lg border border-gray-300 px-4 py-3 text-base outline-none transition focus:border-[#8B5BA5] focus:ring-2 focus:ring-purple-200"
    placeholder="Enter your email"
  />
</div>

{/* Password */}
<div>
  <label className="mb-2 block text-sm font-medium text-gray-700">
    Password
  </label>

  <div className="relative">
    <input
      type={showPassword ? "text" : "password"}
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      required
      className="w-full min-w-0 rounded-lg border border-gray-300 px-4 py-3 pr-12 text-base outline-none transition focus:border-[#8B5BA5] focus:ring-2 focus:ring-purple-200"
      placeholder="Enter your password"
    />

    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#571C7A]"
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
    </button>
  </div>
</div>
         
<div className="text-right">
  <button
    type="button"
    onClick={() => navigate("/admin/forgot-password")}
    className="text-sm font-medium text-[#8B5BA5] hover:text-[#571C7A]"
  >
    Forgot Password?
  </button>
</div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
          className="w-full rounded-lg bg-[#571C7A] py-3 text-base font-semibold text-white transition hover:bg-[#713A91] focus:outline-none focus:ring-2 focus:ring-[#8B5BA5] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

        </form>

        <p className="mt-6 text-center text-xs text-gray-400">
          Shallom Brand Management Portal
        </p>

      </div>
    </div>
  );
}

export default AdminLogin;