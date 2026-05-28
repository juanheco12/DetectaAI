"use client";
import { useEffect, useState } from "react";
import { FileText, Plus, Download, Clock, CheckCircle, XCircle, Loader } from "lucide-react";
import { motion } from "framer-motion";
import TopBar from "@/components/layout/TopBar";
import { reportApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Report } from "@/types";
import toast from "react-hot-toast";

const MOCK_REPORTS: Report[] = [
  { id: "1", tenant_id: "t1", title: "Weekly Security Summary", report_type: "security", status: "ready", created_at: new Date(Date.now() - 86400000).toISOString(), completed_at: new Date(Date.now() - 86000000).toISOString(), file_url: "#" },
  { id: "2", tenant_id: "t1", title: "Industrial Safety Report – May 2026", report_type: "industrial_safety", status: "ready", created_at: new Date(Date.now() - 172800000).toISOString(), completed_at: new Date(Date.now() - 172000000).toISOString(), file_url: "#" },
  { id: "3", tenant_id: "t1", title: "Monthly Detection Analytics", report_type: "analytics", status: "generating", created_at: new Date(Date.now() - 300000).toISOString() },
  { id: "4", tenant_id: "t1", title: "Urban Change Detection Q1 2026", report_type: "urban_detection", status: "ready", created_at: new Date(Date.now() - 604800000).toISOString(), completed_at: new Date(Date.now() - 603000000).toISOString(), file_url: "#" },
];

const STATUS_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  ready: CheckCircle,
  generating: Loader,
  failed: XCircle,
  pending: Clock,
};

const STATUS_COLOR: Record<string, string> = {
  ready: "text-green-400",
  generating: "text-blue-400 animate-spin",
  failed: "text-red-400",
  pending: "text-yellow-400",
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", report_type: "security" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportApi.list()
      .then((res) => setReports(res.data))
      .catch(() => setReports(MOCK_REPORTS))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await reportApi.create(form);
      const res = await reportApi.list();
      setReports(res.data);
    } catch {
      const newReport: Report = {
        id: Date.now().toString(),
        tenant_id: "t1",
        title: form.title,
        report_type: form.report_type,
        status: "pending",
        created_at: new Date().toISOString(),
      };
      setReports([newReport, ...reports]);
    }
    toast.success("Report generation started");
    setShowModal(false);
    setForm({ title: "", report_type: "security" });
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar title="Reports" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-slate-400 text-sm">Generate and download PDF reports</p>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition"
          >
            <Plus className="w-4 h-4" /> New Report
          </button>
        </div>

        <div className="space-y-3">
          {(reports.length > 0 ? reports : MOCK_REPORTS).map((report, i) => {
            const Icon = STATUS_ICON[report.status] ?? Clock;
            return (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass rounded-xl p-4 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{report.title}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-slate-500 capitalize">{report.report_type.replace(/_/g, " ")}</span>
                    <span className="text-xs text-slate-600">
                      {new Date(report.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <Icon className={cn("w-4 h-4", STATUS_COLOR[report.status])} />
                    <span className={cn("text-xs capitalize", STATUS_COLOR[report.status])}>{report.status}</span>
                  </div>
                  {report.status === "ready" && report.file_url && (
                    <a
                      href={report.file_url}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-900/20 text-blue-400 border border-blue-700/30 rounded-lg text-xs hover:bg-blue-900/40 transition"
                    >
                      <Download className="w-3 h-3" /> PDF
                    </a>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 w-full max-w-md"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Generate Report</h3>
              <form onSubmit={handleCreate} className="space-y-4">
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  placeholder="Report title"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={form.report_type}
                  onChange={(e) => setForm({ ...form, report_type: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="security">Security Report</option>
                  <option value="industrial_safety">Industrial Safety</option>
                  <option value="analytics">Analytics Summary</option>
                  <option value="urban_detection">Urban Detection</option>
                  <option value="full">Full Platform Report</option>
                </select>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm hover:bg-slate-700 transition">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition">Generate</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
