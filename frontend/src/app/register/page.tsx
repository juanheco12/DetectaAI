"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { authApi } from "@/lib/api";
import { useStore } from "@/hooks/useStore";

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useStore((s) => s.setUser);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    tenant_name: "",
    tenant_slug: "",
    industry: "",
    admin_full_name: "",
    admin_email: "",
    admin_password: "",
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "tenant_name"
        ? { tenant_slug: value.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-") }
        : {}),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.register(form);
      Cookies.set("access_token", res.data.access_token, { expires: 1 });
      const me = await authApi.me();
      setUser(me.data);
      toast.success("Organization registered successfully!");
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? "Registration failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold gradient-text">DetectaAI</span>
        </div>

        <h2 className="text-3xl font-bold text-white mb-2">Create Organization</h2>
        <p className="text-slate-400 mb-8">Set up your AI surveillance workspace</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Organization Name</label>
              <input
                name="tenant_name"
                value={form.tenant_name}
                onChange={handleChange}
                required
                className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                placeholder="Acme Corp"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Slug</label>
              <input
                name="tenant_slug"
                value={form.tenant_slug}
                onChange={handleChange}
                required
                className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                placeholder="acme-corp"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Industry</label>
            <select
              name="industry"
              value={form.industry}
              onChange={handleChange}
              className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value="">Select industry</option>
              <option value="industrial">Industrial / Manufacturing</option>
              <option value="security">Security & Surveillance</option>
              <option value="government">Government</option>
              <option value="healthcare">Healthcare</option>
              <option value="logistics">Logistics & Transport</option>
              <option value="retail">Retail</option>
              <option value="urban">Urban Planning</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Admin Full Name</label>
            <input
              name="admin_full_name"
              value={form.admin_full_name}
              onChange={handleChange}
              required
              className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              placeholder="John Smith"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Admin Email</label>
            <input
              name="admin_email"
              type="email"
              value={form.admin_email}
              onChange={handleChange}
              required
              className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              placeholder="admin@company.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
            <input
              name="admin_password"
              type="password"
              value={form.admin_password}
              onChange={handleChange}
              required
              minLength={8}
              className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              placeholder="Minimum 8 characters"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-all duration-200 glow-blue"
          >
            {loading ? "Creating organization…" : "Create Organization"}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-500 text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
