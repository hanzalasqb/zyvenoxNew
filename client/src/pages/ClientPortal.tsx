import React, { useState, useEffect } from "react";
import { Activity, ArrowUpRight, CheckCircle2, Clock3, Download, FileText, LogOut, MessageSquareText, Moon, ShieldCheck, Sun, Trash2, Upload, UserRound } from "lucide-react";
import { Link } from "wouter";
import SeoHead from "@/components/SeoHead";
import { trpc } from "@/lib/trpc";
import { useTheme } from "@/contexts/ThemeContext";
import { BRIEF_STATUSES, briefStageProgress } from "@shared/briefWorkflow";

const statuses = BRIEF_STATUSES;

function PortalThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return <button type="button" className="admin-theme-toggle portal-theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}><span className="theme-toggle-icon">{theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}</span><span>{theme === "dark" ? "Light mode" : "Dark mode"}</span></button>;
}

function PortalAuth() {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [form, setForm] = useState({ email: "", password: "", name: "", company: "" });
  const [successMsg, setSuccessMsg] = useState("");
  const [error, setError] = useState("");
  const utils = trpc.useUtils();

  const login = trpc.clientPortal.login.useMutation({
    onSuccess: ({ token }) => {
      sessionStorage.setItem("zyvenox-client-token", token);
      void utils.clientPortal.me.invalidate();
    },
    onError: (err) => setError(err.message),
  });

  const register = trpc.clientPortal.register.useMutation({
    onSuccess: () => {
      setSuccessMsg("Account created successfully. An administrator will review and approve your access shortly.");
      setMode("login");
      setForm((prev) => ({ ...prev, password: "" }));
    },
    onError: (err) => setError(err.message),
  });

  const requestReset = trpc.clientPortal.requestPasswordReset.useMutation({
    onSuccess: () => setSuccessMsg("Password reset instructions sent to your email."),
    onError: (err) => setError(err.message),
  });

  return (
    <main className="admin-login">
      <div className="admin-login-tools"><PortalThemeToggle /></div>
      <div className="admin-login-card glass-card">
        <div className="admin-lock"><ShieldCheck size={26} /></div>
        <span className="eyebrow">Zyvenox Lab · Client workspace</span>
        <h1>{mode === "login" ? "Client portal" : mode === "register" ? "Create account" : "Reset password"}</h1>
        <p>{mode === "login" ? "Securely sign in to chat with your delivery pod, upload project files, and track real-time milestones." : mode === "register" ? "Register your account to connect with Zyvenox Lab engineers." : "Enter your email address to receive password reset instructions."}</p>

        {error && <div className="form-error">{error}</div>}
        {successMsg && <div style={{ background: "rgba(81,207,102,0.1)", border: "1px solid rgba(81,207,102,0.3)", color: "#51cf66", padding: "10px 14px", fontSize: "0.8rem", marginBottom: 15 }}>{successMsg}</div>}

        <form onSubmit={(e) => {
          e.preventDefault();
          setError("");
          setSuccessMsg("");
          if (mode === "login") login.mutate({ email: form.email, password: form.password });
          else if (mode === "register") register.mutate(form);
          else requestReset.mutate({ email: form.email });
        }}>
          {mode === "register" && (
            <>
              <label style={{ display: "grid", gap: 6, marginBottom: 14, fontSize: "0.74rem" }}>Full name
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Hanzala" />
              </label>
              <label style={{ display: "grid", gap: 6, marginBottom: 14, fontSize: "0.74rem" }}>Company / Organization
                <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Zyvenox Corp" />
              </label>
            </>
          )}
          <label style={{ display: "grid", gap: 6, marginBottom: 14, fontSize: "0.74rem" }}>Email address
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="client@company.com" />
          </label>
          {mode !== "forgot" && (
            <label style={{ display: "grid", gap: 6, marginBottom: 18, fontSize: "0.74rem" }}>Password
              <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </label>
          )}
          <button type="submit" className="button button-primary" style={{ width: "100%" }} disabled={login.isPending || register.isPending || requestReset.isPending}>
            {login.isPending || register.isPending ? "Connecting..." : mode === "login" ? "Access client portal" : mode === "register" ? "Submit registration" : "Send reset link"}
          </button>
        </form>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18, fontSize: "0.75rem" }}>
          {mode === "login" ? (
            <>
              <button type="button" onClick={() => { setMode("register"); setError(""); setSuccessMsg(""); }} style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", padding: 0 }}>Create an account</button>
              <button type="button" onClick={() => { setMode("forgot"); setError(""); setSuccessMsg(""); }} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 0 }}>Forgot password?</button>
            </>
          ) : (
            <button type="button" onClick={() => { setMode("login"); setError(""); setSuccessMsg(""); }} style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", padding: 0 }}>Back to sign in</button>
          )}
        </div>
      </div>
    </main>
  );
}

export default function ClientPortal() {
  const { data: session, isLoading: loadingSession } = trpc.clientPortal.me.useQuery();
  const { data: briefs, isLoading: loadingBriefs } = trpc.clientPortal.myBriefs.useQuery(undefined, { enabled: Boolean(session), refetchInterval: 10_000 });
  const { data: assets, isLoading: loadingAssets } = trpc.clientPortal.assets.useQuery(undefined, { enabled: Boolean(session), refetchInterval: 15_000 });
  const [chatInput, setChatInput] = useState<Record<number, string>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const utils = trpc.useUtils();

  const logout = trpc.clientPortal.logout.useMutation({
    onSuccess: () => {
      sessionStorage.removeItem("zyvenox-client-token");
      void utils.clientPortal.me.invalidate();
    },
  });

  const askMutation = trpc.clientPortal.askQuestion.useMutation({
    onSuccess: () => {
      setChatInput({});
      void utils.clientPortal.myBriefs.invalidate();
    },
  });

  const uploadMutation = trpc.clientPortal.uploadAsset.useMutation({
    onSuccess: () => {
      setUploading(false);
      setUploadError("");
      void utils.clientPortal.assets.invalidate();
      void utils.clientPortal.myBriefs.invalidate();
    },
    onError: (err) => {
      setUploading(false);
      setUploadError(err.message || "Failed to upload file.");
    },
  });

  const deleteAsset = trpc.clientPortal.deleteAsset.useMutation({
    onSuccess: () => void utils.clientPortal.assets.invalidate(),
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, briefId?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setUploadError("File size exceeds 25MB limit.");
      return;
    }
    setUploading(true);
    setUploadError("");
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || "");
      const base64 = res.includes(",") ? res.split(",")[1] ?? "" : res;
      uploadMutation.mutate({
        fileName: file.name,
        fileBase64: base64,
        fileSize: file.size,
        mimeType: file.type || "application/octet-stream",
        briefId,
      });
    };
    reader.onerror = () => {
      setUploading(false);
      setUploadError("Failed to read local file.");
    };
    reader.readAsDataURL(file);
  };

  if (loadingSession) return <main className="portal-loading"><div className="loader-orbit" /><span>Opening client portal...</span></main>;
  if (!session) return <><SeoHead title="Client portal | Zyvenox Lab" description="Log in to the secure client workspace." path="/portal" noIndex schema={{ "@type": "WebPage", name: "Client Portal Login" }} /><PortalAuth /></>;

  const activeBrief = briefs?.[0];
  const status = activeBrief?.status ?? "Under Review";
  const progressPct = briefStageProgress(status as any);

  return (
    <>
      <SeoHead title="Client Workspace | Zyvenox Lab" description="Secure client workspace for real-time chat, file sharing, and project progress tracking." path="/portal" noIndex schema={{ "@type": "WebPage", name: "Client Portal Workspace" }} />
      <main className="portal-dashboard">
        <div className="container" style={{ display: "grid", gap: 30 }}>
          <header className="portal-header">
            <div>
              <PortalThemeToggle />
              <span className="eyebrow">Client portal · Secure workspace</span>
              <h1>Welcome back, <em>{session.name}</em></h1>
              <p>Direct engineering chat, file sharing, and live delivery progress with Zyvenox Lab.</p>
            </div>
            <button type="button" className="button button-ghost" onClick={() => logout.mutate()}>
              <LogOut size={15} /> Sign out
            </button>
          </header>

          <div className="portal-summary">
            <div>
              <span className="portal-summary-icon"><UserRound size={18} /></span>
              <small>Account status</small>
              <strong style={{ color: session.status === "active" ? "#51cf66" : "#eab308" }}>{session.status === "active" ? "Approved & Active" : session.status}</strong>
            </div>
            <div>
              <span className="portal-summary-icon"><Activity size={18} /></span>
              <small>Active workstream</small>
              <strong>{activeBrief ? activeBrief.projectTitle : "Awaiting brief deal"}</strong>
            </div>
            <div>
              <span className="portal-summary-icon"><ShieldCheck size={18} /></span>
              <small>Progress</small>
              <strong>{progressPct}% completed</strong>
            </div>
          </div>

          {/* Progress Bar Section */}
          <section className="glass-card" style={{ padding: 25 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div>
                <span className="eyebrow">Project progress</span>
                <h3 style={{ margin: "4px 0 0" }}>{activeBrief ? activeBrief.projectTitle : "General engagement stream"}</h3>
              </div>
              <span className="brief-status"><span className="status-pulse" />{status}</span>
            </div>
            <div style={{ margin: "14px 0 8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", color: "var(--text-muted)", marginBottom: 6 }}>
                <span>Milestone completion path</span>
                <strong style={{ color: "var(--accent)" }}>{progressPct}%</strong>
              </div>
              <div className="brief-progress-track" style={{ height: 10 }}><span style={{ width: `${Math.max(8, progressPct)}%` }} /></div>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14, fontSize: "0.72rem", color: "var(--text-faint)" }}>
              {statuses.map((st, idx) => (
                <span key={st} style={{ display: "inline-flex", alignItems: "center", gap: 5, color: statuses.indexOf(status as any) >= idx ? "var(--text)" : "var(--text-faint)" }}>
                  {statuses.indexOf(status as any) > idx ? <CheckCircle2 size={13} style={{ color: "var(--accent)" }} /> : <Clock3 size={13} />} {st}
                </span>
              ))}
            </div>
          </section>

          {/* Chatbox & File Sharing Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 25 }}>
            {/* Chatbox with Admin */}
            <section className="glass-card" style={{ padding: 25, display: "grid", gridTemplateRows: "auto 1fr auto", minHeight: 420 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 15, borderBottom: "1px solid var(--line)", marginBottom: 15 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <MessageSquareText size={18} style={{ color: "var(--accent)" }} />
                  <h3 style={{ margin: 0, fontSize: "1rem" }}>Direct chat with Zyvenox Lab</h3>
                </div>
                <span style={{ fontSize: "0.68rem", color: "var(--text-faint)" }}>{activeBrief ? `Brief #${activeBrief.id}` : "General support"}</span>
              </div>

              <div className="client-chat-thread" style={{ overflowY: "auto", maxHeight: 280, display: "grid", gap: 10, alignContent: "start", paddingRight: 4 }}>
                {activeBrief?.activity?.length ? (
                  activeBrief.activity.filter((ev: any) => ev.kind !== "submitted").map((ev: any) => {
                    const fromAdmin = ev.kind === "admin_reply" || ev.kind === "milestone";
                    return (
                      <div key={ev.id} className={`client-chat-message ${fromAdmin ? "from-admin" : "from-client"}`}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                          <strong>{fromAdmin ? "Zyvenox Lab Admin" : session.name}</strong>
                          <small>{new Date(ev.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                        </div>
                        <p>{ev.description}</p>
                        <span style={{ fontSize: "0.6rem", opacity: 0.7 }}>{ev.title}</span>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: "40px 0", textAlign: "center", color: "var(--text-faint)", fontSize: "0.78rem" }}>
                    No messages yet. Send a message below to start your conversation with the engineering pod.
                  </div>
                )}
              </div>

              <div style={{ marginTop: 15, paddingTop: 15, borderTop: "1px solid var(--line)" }}>
                {activeBrief ? (
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      value={chatInput[activeBrief.id] ?? ""}
                      onChange={(e) => setChatInput({ ...chatInput, [activeBrief.id]: e.target.value })}
                      placeholder="Type a message or share requirements with admin..."
                      style={{ flex: 1, padding: "9px 12px", background: "var(--bg)", border: "1px solid var(--line)", color: "var(--text)", fontSize: "0.8rem" }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && chatInput[activeBrief.id]?.trim()) {
                          askMutation.mutate({ briefId: activeBrief.id, question: chatInput[activeBrief.id] });
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={!chatInput[activeBrief.id]?.trim() || askMutation.isPending}
                      onClick={() => askMutation.mutate({ briefId: activeBrief.id, question: chatInput[activeBrief.id] })}
                    >
                      Send
                    </button>
                  </div>
                ) : (
                  <p style={{ margin: 0, fontSize: "0.76rem", color: "var(--text-faint)", textAlign: "center" }}>Your secure workspace is being prepared. Refresh shortly to start a direct conversation with the Zyvenox Lab team.</p>
                )}
              </div>
            </section>

            {/* File Upload & Share with Admin */}
            <section className="glass-card" style={{ padding: 25, display: "grid", gridTemplateRows: "auto 1fr", minHeight: 420 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 15, borderBottom: "1px solid var(--line)", marginBottom: 15 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Upload size={18} style={{ color: "var(--accent)" }} />
                  <h3 style={{ margin: 0, fontSize: "1rem" }}>Shared files &amp; resources</h3>
                </div>
                <label className="button button-primary" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.72rem", padding: "6px 12px", margin: 0 }}>
                  <Upload size={14} /> {uploading ? "Uploading..." : "Upload & Share"}
                  <input type="file" hidden onChange={(e) => handleFileUpload(e, activeBrief?.id)} disabled={uploading} />
                </label>
              </div>

              {uploadError && <div className="form-error" style={{ marginBottom: 12 }}>{uploadError}</div>}

              <div style={{ display: "grid", gap: 10, overflowY: "auto", maxHeight: 310, alignContent: "start" }}>
                {assets?.length ? (
                  assets.map((asset: any) => (
                    <div key={asset.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", border: "1px solid var(--line)", background: "var(--bg)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                        <FileText size={16} style={{ color: "var(--accent)", flex: "none" }} />
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ display: "block", fontSize: "0.78rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{asset.fileName}</strong>
                          <span style={{ color: "var(--text-faint)", fontSize: "0.62rem" }}>{asset.uploadedBy === "admin" ? "Shared by Zyvenox Lab Admin" : "Shared by you"} · {(asset.fileSize / 1024).toFixed(1)} KB</span>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 6, flex: "none" }}>
                        <a href={asset.fileUrl} download={asset.fileName} className="button button-ghost" style={{ padding: "5px 8px", fontSize: "0.7rem" }} title="Download">
                          <Download size={13} />
                        </a>
                        {asset.uploadedBy !== "admin" && (
                          <button type="button" className="button button-ghost" style={{ padding: "5px 8px", color: "#ed8c8c", fontSize: "0.7rem" }} onClick={() => deleteAsset.mutate({ id: asset.id })} title="Delete file">
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ padding: "40px 0", textAlign: "center", color: "var(--text-faint)", fontSize: "0.78rem" }}>
                    No files uploaded yet. Upload specifications, designs, or code archives to share with your administrator pod.
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
