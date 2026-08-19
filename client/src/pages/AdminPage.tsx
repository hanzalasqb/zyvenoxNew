import React, { useState, useEffect, useMemo } from "react";
import { BarChart3, BookOpen, BriefcaseBusiness, CalendarDays, Check, ChevronRight, FileImage, ImagePlus, LayoutDashboard, LogOut, Mail, MessageSquareText, Moon, Plus, Save, Settings2, ShieldCheck, Sun, Trash2, Upload, UserRound, Users, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { LocalUploadDropzone } from "@/components/LocalUploadDropzone";
import { localGalleryPaths, localMediaPath, serializeLocalGallery } from "@/lib/media";
import { MediaLibrary } from "@/components/MediaLibrary";
import AdminClientPortal from "@/pages/AdminClientPortal";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Calendar } from "@/components/ui/calendar";
import { isBriefActivityUnread } from "@shared/briefWorkflow";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTheme } from "@/contexts/ThemeContext";

type Resource = "overview" | "media" | "settings" | "services" | "projects" | "portfolio" | "stats" | "team" | "contacts" | "briefs" | "clientPortal" | "clients";
const resourceLabels: Record<Resource, string> = { overview: "Overview", media: "Media library", settings: "Site settings", services: "Services", projects: "Projects", portfolio: "Portfolio", stats: "Success rate", team: "Team profiles", contacts: "Contact entries", briefs: "Client briefs", clientPortal: "Client portal", clients: "Client accounts" };
const resourceIcons: Record<Resource, typeof LayoutDashboard> = { overview: LayoutDashboard, media: FileImage, settings: Settings2, services: BriefcaseBusiness, projects: BookOpen, portfolio: ImagePlus, stats: BarChart3, team: Users, contacts: Mail, briefs: MessageSquareText, clientPortal: MessageSquareText, clients: UserRound };

function field(value: any) { return value === undefined || value === null ? "" : String(value); }

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return <button type="button" className="admin-theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}><span className="theme-toggle-icon">{theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}</span><span>{theme === "dark" ? "Light mode" : "Dark mode"}</span></button>;
}
function adminMediaField(key: string, value: any) {
  if (key === "additionalImages") return serializeLocalGallery(localGalleryPaths(field(value)));
  if (["imageUrl", "mediaUrl", "avatarUrl"].includes(key)) return localMediaPath(field(value));
  return field(value);
}

function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const utils = trpc.useUtils();
  const login = trpc.admin.login.useMutation({ onSuccess: ({ token }) => { sessionStorage.setItem("zyvenox-admin-token", token); void utils.admin.me.invalidate(); }, onError: (err) => setError(err.message) });
  return <main className="admin-login"><div className="admin-login-tools"><ThemeToggle /></div><div className="admin-login-card"><div className="admin-lock"><ShieldCheck size={26} /></div><span className="eyebrow">Zyvenox Lab / Secure console</span><h1>Operator access.</h1><p>Authenticate to edit the live content system. This workspace is protected by a signed session.</p><form onSubmit={(event) => { event.preventDefault(); setError(""); login.mutate({ username, password }); }}><label>Username<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="operator ID" /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="access key" /></label>{error && <div className="form-error">{error}</div>}<button className="button button-primary" disabled={login.isPending} type="submit">{login.isPending ? "Verifying..." : "Enter console"}<ChevronRight size={16} /></button></form><span className="admin-security-note"><ShieldCheck size={14} /> Session expires automatically after 12 hours</span></div></main>;
}

function AdminField({ label, value, onChange, multiline = false, type = "text", placeholder = "" }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean; type?: string; placeholder?: string }) {
  return <label>{label}{multiline ? <textarea rows={4} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /> : <input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />}</label>;
}

export default function AdminPage() {
  const { data: session, isLoading: sessionLoading } = trpc.admin.me.useQuery();
  if (sessionLoading) return <main className="admin-loading"><div className="loader-orbit" /><span>Initializing secure console...</span></main>;
  if (!session?.authenticated) return <LoginScreen />;
  return <AdminConsole />;
}

function AdminConsole() {
  const [resource, setResource] = useState<Resource>("overview");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.content.all.useQuery();
  const { data: briefs, isLoading: briefsLoading } = trpc.admin.allBriefs.useQuery(undefined, { enabled: true, refetchInterval: 20_000 });
  const { data: clients, isLoading: clientsLoading } = trpc.admin.clientDirectory.useQuery(undefined, { enabled: resource === "clients" || resource === "clientPortal" });
  const logout = trpc.admin.logout.useMutation({ onSuccess: () => { sessionStorage.removeItem("zyvenox-admin-token"); window.location.reload(); } });
  const settingsMutation = trpc.admin.updateSettings.useMutation({ onSuccess: () => refresh("Settings saved") });
  const createService = trpc.admin.createService.useMutation({ onSuccess: () => refresh("Service created") });
  const updateService = trpc.admin.updateService.useMutation({ onSuccess: () => refresh("Service updated") });
  const deleteService = trpc.admin.deleteService.useMutation({ onSuccess: () => refresh("Service removed") });
  const createProject = trpc.admin.createProject.useMutation({ onSuccess: () => refresh("Project created") });
  const updateProject = trpc.admin.updateProject.useMutation({ onSuccess: () => refresh("Project updated") });
  const deleteProject = trpc.admin.deleteProject.useMutation({ onSuccess: () => refresh("Project removed") });
  const createPortfolio = trpc.admin.createPortfolioItem.useMutation({ onSuccess: () => refresh("Portfolio item created") });
  const updatePortfolio = trpc.admin.updatePortfolioItem.useMutation({ onSuccess: () => refresh("Portfolio item updated") });
  const deletePortfolio = trpc.admin.deletePortfolioItem.useMutation({ onSuccess: () => refresh("Portfolio item removed") });
  const createStat = trpc.admin.createStat.useMutation({ onSuccess: () => refresh("Metric created") });
  const updateStat = trpc.admin.updateStat.useMutation({ onSuccess: () => refresh("Metric updated") });
  const deleteStat = trpc.admin.deleteStat.useMutation({ onSuccess: () => refresh("Metric removed") });
  const createTeam = trpc.admin.createTeamMember.useMutation({ onSuccess: () => refresh("Team profile created") });
  const updateTeam = trpc.admin.updateTeamMember.useMutation({ onSuccess: () => refresh("Team profile updated") });
  const deleteTeam = trpc.admin.deleteTeamMember.useMutation({ onSuccess: () => refresh("Team profile removed") });
  const updateBriefStatus = trpc.admin.updateBriefStatus.useMutation({ onSuccess: () => { setNotice("Brief status updated"); void utils.admin.allBriefs.invalidate(); window.setTimeout(() => setNotice(""), 2800); } });
  const startProject = trpc.admin.startProject.useMutation({ onSuccess: () => { setNotice("Project started and client progress updated"); void utils.admin.allBriefs.invalidate(); window.setTimeout(() => setNotice(""), 2800); } });

  function refresh(message: string) {
    setNotice(message);
    setEditingId(null);
    void utils.content.all.invalidate();
    window.setTimeout(() => setNotice(""), 2800);
  }
  const list = resource === "media" ? undefined : resource === "briefs" || resource === "clientPortal" ? briefs : resource === "clients" ? clients : resource === "services" ? data?.services : resource === "projects" ? data?.projects : resource === "portfolio" ? data?.portfolioItems : resource === "stats" ? data?.successStats : resource === "team" ? data?.teamMembers : data?.contactEntries;
  const current = useMemo(() => (list as any[] | undefined)?.find((item) => item.id === editingId), [editingId, list]);
  useEffect(() => {
    if (resource === "settings") {
      const settings = data?.settings;
      setForm(settings ? Object.fromEntries(Object.entries(settings).map(([key, value]) => [key, field(value)])) : {});
    } else if (current) {
      setForm(Object.fromEntries(Object.entries(current).map(([key, value]) => [key, adminMediaField(key, value)])));
    } else {
      setForm({ order: "0", featured: "1", portfolioVisible: "1", icon: resource === "stats" ? "Activity" : resource === "services" ? "Code" : "" });
    }
  }, [current, data?.settings, resource]);
  function setValue(key: string, value: string) { setForm((previous) => ({ ...previous, [key]: value })); }
  function selectResource(next: Resource) { setResource(next); setEditingId(null); setNotice(""); }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (resource === "settings") {
      settingsMutation.mutate({
        siteTitle: form.siteTitle ?? "",
        tagline: form.tagline ?? "",
        description: form.description ?? "",
        portfolioVisible: Number(form.portfolioVisible ?? 1),
        contactEmail: form.contactEmail ?? "",
        contactPhone: form.contactPhone ?? "",
        address: form.address ?? "",
        socialLinks: form.socialLinks ?? "{}",
        chatbotGreeting: form.chatbotGreeting ?? "",
        chatbotQuickReplies: form.chatbotQuickReplies ?? "",
        pricingCurrency: form.pricingCurrency === "PKR" ? "PKR" : "USD",
        estimatePrimaryCapability: form.estimatePrimaryCapability ?? "Full-stack platform",
        estimateEngagementShape: form.estimateEngagementShape ?? "Growth build",
        estimateArchitectureComplexity: form.estimateArchitectureComplexity ?? "Multi-system",
        estimateIntegrations: Number(form.estimateIntegrations ?? 5),
        estimateZeroTrust: Number(form.estimateZeroTrust ?? 1),
        estimateAiAcceleration: Number(form.estimateAiAcceleration ?? 1),
        estimateRangeMin: Number(form.estimateRangeMin ?? 83000),
        estimateRangeMax: Number(form.estimateRangeMax ?? 135000),
        estimateTimeline: form.estimateTimeline ?? "16 – 20 weeks",
        estimateModel: form.estimateModel ?? "Senior pod",
        estimateNote: form.estimateNote ?? "Use this as a conversation starter, not a quote. We will sharpen it after discovery.",
      });
      return;
    }
    const payload: any = { ...form, order: Number(form.order || 0) };
    if (resource === "projects") payload.featured = Number(form.featured || 0);
    if (!editingId) {
      if (resource === "services") createService.mutate(payload); else if (resource === "projects") createProject.mutate(payload); else if (resource === "portfolio") createPortfolio.mutate(payload); else if (resource === "stats") createStat.mutate(payload); else if (resource === "team") createTeam.mutate(payload); else if (resource === "contacts") createContact.mutate(payload);
    } else {
      if (resource === "services") updateService.mutate({ id: editingId, data: payload }); else if (resource === "projects") updateProject.mutate({ id: editingId, data: payload }); else if (resource === "portfolio") updatePortfolio.mutate({ id: editingId, data: payload }); else if (resource === "stats") updateStat.mutate({ id: editingId, data: payload }); else if (resource === "team") updateTeam.mutate({ id: editingId, data: payload }); else if (resource === "contacts") updateContact.mutate({ id: editingId, data: payload });
    }
  }
  function remove(id: number) {
    if (!window.confirm("Remove this item from the live site?")) return;
    if (resource === "services") deleteService.mutate({ id }); else if (resource === "projects") deleteProject.mutate({ id }); else if (resource === "portfolio") deletePortfolio.mutate({ id }); else if (resource === "stats") deleteStat.mutate({ id }); else if (resource === "team") deleteTeam.mutate({ id }); else if (resource === "contacts") deleteContact.mutate({ id });
  }
  const createContact = trpc.admin.createContactEntry.useMutation({ onSuccess: () => refresh("Contact entry created") });
  const updateContact = trpc.admin.updateContactEntry.useMutation({ onSuccess: () => refresh("Contact entry updated") });
  const deleteContact = trpc.admin.deleteContactEntry.useMutation({ onSuccess: () => refresh("Contact entry removed") });

  const fieldsByResource: Record<string, Array<{ key: string; label: string; multiline?: boolean; type?: string; placeholder?: string; multiple?: boolean }>> = {
    services: [{ key: "title", label: "Title" }, { key: "category", label: "Category" }, { key: "slug", label: "URL slug" }, { key: "shortDescription", label: "Short description", multiline: true }, { key: "fullDescription", label: "Full description", multiline: true }, { key: "icon", label: "Lucide icon name", placeholder: "Code / Shield / Cpu" }, { key: "features", label: "Sub-features (one per line)", multiline: true }, { key: "order", label: "Display order", type: "number" }],
    projects: [{ key: "title", label: "Title" }, { key: "client", label: "Client" }, { key: "category", label: "Category" }, { key: "summary", label: "Summary", multiline: true }, { key: "imageUrl", label: "Project Image (Upload from local PC)", type: "dropzone" }, { key: "metrics", label: "Outcome metric" }, { key: "featured", label: "Featured (1 or 0)", type: "number" }, { key: "order", label: "Display order", type: "number" }],
    portfolio: [{ key: "title", label: "Portfolio title" }, { key: "authorName", label: "Person / author" }, { key: "authorRole", label: "Role" }, { key: "description", label: "Description", multiline: true }, { key: "detailedBio", label: "Detailed Bio / Extended Info", multiline: true }, { key: "mediaUrl", label: "Primary Portfolio Media (Upload from local PC)", type: "dropzone" }, { key: "additionalImages", label: "Portfolio gallery images (select multiple local files)", type: "dropzone", multiple: true }, { key: "tags", label: "Tags (comma separated)" }, { key: "order", label: "Display order", type: "number" }],
    stats: [{ key: "label", label: "Metric label" }, { key: "value", label: "Value" }, { key: "description", label: "Description", multiline: true }, { key: "icon", label: "Lucide icon name" }, { key: "order", label: "Display order", type: "number" }],
    team: [{ key: "name", label: "Name" }, { key: "role", label: "Role" }, { key: "bio", label: "Bio", multiline: true }, { key: "avatarUrl", label: "Avatar Photo (Upload from local PC)", type: "dropzone" }, { key: "skills", label: "Skills (comma separated)" }, { key: "order", label: "Display order", type: "number" }],
    contacts: [{ key: "type", label: "Type (email, phone, address, social)" }, { key: "label", label: "Label / Title" }, { key: "value", label: "Value / URL / Number" }, { key: "order", label: "Display order", type: "number" }],
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="brand-glyph"><span /></span>
          <span className="brand-wordmark">zyvenox<span>lab</span></span>
        </div>
        <div className="admin-sidebar-label">Control room</div>
        <nav>
          {(Object.keys(resourceLabels) as Resource[]).map((item) => {
            const Icon = resourceIcons[item];
            return (
              <button key={item} className={resource === item ? "active" : ""} onClick={() => selectResource(item)}>
                <Icon size={17} />
                <span>{resourceLabels[item]}</span>
                {item === "briefs" && (briefs ?? []).some((brief: any) => (brief.activity ?? []).some((event: any) => isBriefActivityUnread(event, "admin"))) && <span className="notification-dot" aria-label="Unread client activity" />}
                {resource === item && <ChevronRight size={14} />}
              </button>
            );
          })}
        </nav>
        <div className="admin-sidebar-footer">
          <a href="/" target="_blank" rel="noreferrer">View public site <ChevronRight size={14} /></a>
          <button onClick={() => logout.mutate()}><LogOut size={16} />Sign out</button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="eyebrow">Zyvenox Lab / Admin</span>
            <h1>{resourceLabels[resource]}</h1>
          </div>
          <div className="admin-topbar-actions"><ThemeToggle /><div className="admin-health"><span className="status-pulse" />Live content system</div></div>
        </header>

        {notice && <div className="admin-notice"><Check size={16} />{notice}</div>}

        {isLoading || (resource === "briefs" && briefsLoading) || (resource === "clients" && clientsLoading) ? (
          <div className="admin-empty">Loading live content...</div>
        ) : resource === "overview" ? (
          <Overview data={data} onSelect={selectResource} />
        ) : resource === "media" ? (
          <MediaLibrary />
        ) : resource === "briefs" ? (
          <BriefManagement briefs={briefs ?? []} onUpdate={(id, status, notes) => updateBriefStatus.mutate({ id, status, adminNotes: notes })} onStart={(briefId, note) => startProject.mutate({ briefId, note })} />
        ) : resource === "clientPortal" ? (
          <AdminClientPortal clients={clients ?? []} briefs={briefs ?? []} />
        ) : resource === "clients" ? (
          <ClientDirectory clients={clients ?? []} />
        ) : resource === "settings" ? (
          <form className="admin-editor glass-card" onSubmit={submit}>
            <div className="editor-header">
              <div>
                <span className="eyebrow">Global controls</span>
                <h2>Public site settings &amp; AI chat</h2>
              </div>
              <button className="button button-primary" type="submit"><Save size={16} />Save settings</button>
            </div>
            <div className="editor-grid">
              <AdminField label="Site title" value={form.siteTitle ?? ""} onChange={(value) => setValue("siteTitle", value)} />
              <AdminField label="Tagline" value={form.tagline ?? ""} onChange={(value) => setValue("tagline", value)} />
              <AdminField label="Contact email" value={form.contactEmail ?? ""} onChange={(value) => setValue("contactEmail", value)} type="email" />
              <AdminField label="Contact phone" value={form.contactPhone ?? ""} onChange={(value) => setValue("contactPhone", value)} />
              <AdminField label="Address" value={form.address ?? ""} onChange={(value) => setValue("address", value)} />
              <AdminField label="Social links (JSON)" value={form.socialLinks ?? "{}"} onChange={(value) => setValue("socialLinks", value)} multiline />
              <AdminField label="Brand description" value={form.description ?? ""} onChange={(value) => setValue("description", value)} multiline />
              <AdminField label="Chatbot initial greeting" value={form.chatbotGreeting ?? ""} onChange={(value) => setValue("chatbotGreeting", value)} multiline />
              <AdminField label="Chatbot quick replies (comma separated)" value={form.chatbotQuickReplies ?? ""} onChange={(value) => setValue("chatbotQuickReplies", value)} />
              <label>Pricing currency<select value={form.pricingCurrency ?? "USD"} onChange={(event) => setValue("pricingCurrency", event.target.value)}><option value="USD">USD — US Dollar</option><option value="PKR">PKR — Pakistani Rupee</option></select></label>
              <AdminField label="Estimate primary capability" value={form.estimatePrimaryCapability ?? "Full-stack platform"} onChange={(value) => setValue("estimatePrimaryCapability", value)} />
              <AdminField label="Estimate engagement shape" value={form.estimateEngagementShape ?? "Growth build"} onChange={(value) => setValue("estimateEngagementShape", value)} />
              <AdminField label="Estimate architecture complexity" value={form.estimateArchitectureComplexity ?? "Multi-system"} onChange={(value) => setValue("estimateArchitectureComplexity", value)} />
              <AdminField label="External integrations" value={form.estimateIntegrations ?? "5"} onChange={(value) => setValue("estimateIntegrations", value)} type="number" />
              <AdminField label="Indicative range minimum" value={form.estimateRangeMin ?? "83000"} onChange={(value) => setValue("estimateRangeMin", value)} type="number" />
              <AdminField label="Indicative range maximum" value={form.estimateRangeMax ?? "135000"} onChange={(value) => setValue("estimateRangeMax", value)} type="number" />
              <AdminField label="Timeline" value={form.estimateTimeline ?? "16 – 20 weeks"} onChange={(value) => setValue("estimateTimeline", value)} />
              <AdminField label="Delivery model" value={form.estimateModel ?? "Senior pod"} onChange={(value) => setValue("estimateModel", value)} />
              <AdminField label="Estimate note" value={form.estimateNote ?? ""} onChange={(value) => setValue("estimateNote", value)} multiline />
            </div>
          </form>
        ) : (
          <div className="admin-resource-layout">
            <section className="admin-list glass-card">
              <div className="editor-header">
                <div>
                  <span className="eyebrow">Live records</span>
                  <h2>{resourceLabels[resource]}</h2>
                </div>
                <button className="button button-dark" onClick={() => setEditingId(null)}><Plus size={16} />New</button>
              </div>
              {(list as any[] | undefined)?.map((item) => (
                <button key={item.id} className={`admin-record ${editingId === item.id ? "selected" : ""}`} onClick={() => setEditingId(item.id)}>
                  <span className="record-index">{String(item.order ?? item.id).padStart(2, "0")}</span>
                  <span>
                    <strong>{item.title ?? item.label ?? item.name ?? item.authorName}</strong>
                    <small>{item.category ?? item.role ?? item.value ?? item.authorRole}</small>
                  </span>
                  <ChevronRight size={15} />
                </button>
              ))}
              {(!list || list.length === 0) && <div className="admin-empty">No records yet. Create the first one.</div>}
            </section>

            <form className="admin-editor glass-card" onSubmit={submit}>
              <div className="editor-header">
                <div>
                  <span className="eyebrow">{editingId ? `Editing record #${editingId}` : "New record"}</span>
                  <h2>{editingId ? "Update content" : "Create content"}</h2>
                </div>
                <button className="button button-primary" type="submit"><Save size={16} />{editingId ? "Update" : "Create"}</button>
              </div>

              <div className="editor-grid">
                {fieldsByResource[resource].map((item) => (
                  <div key={item.key} className={item.multiline || item.type === "dropzone" ? "editor-full" : ""}>
                    {item.type === "dropzone" ? (
                      <LocalUploadDropzone
                        label={item.label}
                        value={form[item.key] ?? ""}
                        onChange={(url) => setValue(item.key, url)}
                        helperText={item.multiple ? "Select or drop multiple JPG, PNG, WEBP, GIF, or SVG files. Images are saved locally on this server." : "Select or drop a JPG, PNG, WEBP, GIF, or SVG file. Images are saved locally on this server."}
                        multiple={item.multiple}
                      />
                    ) : (
                      <AdminField
                        label={item.label}
                        value={form[item.key] ?? ""}
                        onChange={(value) => setValue(item.key, value)}
                        multiline={item.multiline}
                        type={item.type}
                        placeholder={item.placeholder}
                      />
                    )}
                  </div>
                ))}
              </div>

              {editingId && (
                <button type="button" className="delete-button" onClick={() => remove(editingId)}>
                  <Trash2 size={15} />Remove record
                </button>
              )}
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

const briefStatuses = ["Under Review", "Architectural Review", "In Development", "Completed"];

function BriefManagement({ briefs, onUpdate, onStart }: { briefs: any[]; onUpdate: (id: number, status: string, notes: string) => void; onStart: (briefId: number, note?: string) => void }) {
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [replies, setReplies] = useState<Record<number, string>>({});
  const [selectedClient, setSelectedClient] = useState("all");
  const utils = trpc.useUtils();
  const replyMutation = trpc.admin.adminBriefReply.useMutation({ onSuccess: () => { void utils.admin.allBriefs.invalidate(); setReplies({}); } });
  const markRead = trpc.admin.markBriefRead.useMutation({ onSuccess: () => void utils.admin.allBriefs.invalidate() });
  const [deleteBriefError, setDeleteBriefError] = useState<Record<number, string>>({});
  const deleteBriefMutation = trpc.admin.deleteBrief.useMutation({ onSuccess: () => void utils.admin.allBriefs.invalidate(), onError: (error, variables) => setDeleteBriefError((previous) => ({ ...previous, [variables.briefId]: error.message })) });
  const [selectedFiles, setSelectedFiles] = useState<Record<number, File | undefined>>({});
  const [shareErrors, setShareErrors] = useState<Record<number, string>>({});
  const shareAsset = trpc.admin.adminShareAsset.useMutation({ onSuccess: () => { void utils.admin.allBriefs.invalidate(); setSelectedFiles({}); setShareErrors({}); }, onError: (error, variables) => setShareErrors((previous) => ({ ...previous, [variables.briefId]: error.message })) });
  const deleteSharedAsset = trpc.admin.adminDeleteAsset.useMutation({ onSuccess: () => void utils.admin.allBriefs.invalidate() });
  const shareFile = (briefId: number) => {
    const file = selectedFiles[briefId];
    if (!file) return;
    setShareErrors((previous) => ({ ...previous, [briefId]: "" }));
    if (file.size > 25 * 1024 * 1024) {
      setShareErrors((previous) => ({ ...previous, [briefId]: "Files must be 25MB or smaller." }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const fileBase64 = result.includes(",") ? result.split(",")[1] ?? "" : result;
      shareAsset.mutate({ briefId, fileName: file.name, fileBase64, fileSize: file.size, mimeType: file.type || "application/octet-stream" });
    };
    reader.onerror = () => setShareErrors((previous) => ({ ...previous, [briefId]: "The selected file could not be read." }));
    reader.readAsDataURL(file);
  };
  const clientIndex = Array.from(new Map(briefs.map((brief) => [brief.clientEmail, { name: brief.clientName, email: brief.clientEmail }])).values());
  const visibleBriefs = selectedClient === "all" ? briefs : briefs.filter((brief) => brief.clientEmail === selectedClient);
  const openClient = (email: string) => { setSelectedClient(email); briefs.filter((brief) => brief.clientEmail === email).forEach((brief) => markRead.mutate({ briefId: brief.id })); };
  return (
    <div className="brief-management glass-card">
      <div className="editor-header">
        <div>
          <span className="eyebrow">Client workstreams / requests / uploads</span>
          <h2>Submitted project briefs</h2>
          <p className="admin-help-text">Review the client requirement, files, questions, conversation, and delivery status in one place. Client passwords are never shown.</p>
        </div>
      </div>
      <div className="brief-client-index" aria-label="Client brief filters"><button type="button" className={selectedClient === "all" ? "active" : ""} onClick={() => setSelectedClient("all")}>All clients <strong>{briefs.length}</strong></button>{clientIndex.map((client) => { const unread = briefs.filter((brief) => brief.clientEmail === client.email).some((brief) => (brief.activity ?? []).some((event: any) => isBriefActivityUnread(event, "admin"))); return <button type="button" key={client.email} className={selectedClient === client.email ? "active" : ""} onClick={() => openClient(client.email)}><span>{unread && <i className="notification-dot" />}<strong>{client.name}</strong></span><small>{client.email}</small></button>; })}</div>
      <div className="brief-list">
        {visibleBriefs.map((brief) => {
          const conversation = (brief.activity ?? []).filter((event: any) => event.kind !== "submitted");
          return (
            <div key={brief.id} className="brief-card">
              <div className="brief-header">
                <h3>{brief.projectTitle}</h3>
                <span className={`brief-badge ${brief.status}`}>{brief.status}</span>
              </div>
              <p className="brief-client">{brief.clientName} ({brief.clientEmail}) · {brief.serviceCategory}</p>
              <p className="brief-desc">{brief.briefDescription}</p>
              <div className="brief-meta-strip"><span>Budget: <strong>{brief.estimatedBudget}</strong></span><span>Timeline: <strong>{brief.estimatedTimeline}</strong></span><span>Submitted: <strong>{new Date(brief.createdAt).toLocaleDateString()}</strong></span></div>
              <div className="brief-actions">
                {brief.status === "Under Review" && <button type="button" className="button button-primary" onClick={() => onStart(brief.id, notes[brief.id] ?? brief.adminNotes ?? "")}>Start project</button>}
                <select value={brief.status} onChange={(e) => onUpdate(brief.id, e.target.value, notes[brief.id] ?? brief.adminNotes ?? "")} className="status-select" aria-label={`Status for ${brief.projectTitle}`}>
                  {briefStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
                <input type="text" placeholder="Add milestone update note..." value={notes[brief.id] ?? brief.adminNotes ?? ""} onChange={(e) => setNotes({ ...notes, [brief.id]: e.target.value })} />
                <button type="button" className="button button-primary" onClick={() => onUpdate(brief.id, brief.status, notes[brief.id] ?? brief.adminNotes ?? "")}>Save update</button>
                <button type="button" className="client-directory-delete-btn" disabled={deleteBriefMutation.isPending} onClick={() => { if (window.confirm(`Permanently delete Brief #${brief.id} (${brief.projectTitle})? Its chat, activity history, and attached files will be removed from the database and local storage.`)) { setDeleteBriefError((previous) => ({ ...previous, [brief.id]: "" })); deleteBriefMutation.mutate({ briefId: brief.id }); } }}><Trash2 size={13} /> {deleteBriefMutation.isPending ? "Deleting permanently..." : "Permanently delete brief"}</button>
              </div>
              <div className="admin-brief-progress"><div><span className="eyebrow">Work status</span><strong>{brief.status}</strong></div><div className="brief-progress-track"><span style={{ width: `${Math.max(8, Math.round((Math.max(0, briefStatuses.indexOf(brief.status)) / (briefStatuses.length - 1)) * 100))}%` }} /></div><small>{briefStatuses.indexOf(brief.status) + 1} of {briefStatuses.length} delivery stages</small></div>
              <div className="admin-brief-detail-grid">
                <section>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}><span className="eyebrow">Shared project files</span><small style={{ color: "var(--text-faint)" }}>{brief.assets?.length ?? 0} file(s)</small></div>
                  {brief.assets?.length ? <ul className="admin-asset-list">{brief.assets.map((asset: any) => <li key={asset.id}><div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}><a href={asset.fileUrl} download={asset.fileName}>{asset.fileName}</a><button type="button" aria-label={`Delete ${asset.fileName}`} className="button button-ghost" style={{ padding: "3px 6px", color: "#ed8c8c" }} onClick={() => deleteSharedAsset.mutate({ id: asset.id })}><Trash2 size={12} /></button></div><small>{asset.uploadedBy === "admin" ? "Shared by Zyvenox Lab" : "Uploaded by client"} · {(asset.fileSize / 1024).toFixed(1)} KB · {new Date(asset.createdAt).toLocaleDateString()}</small></li>)}</ul> : <p className="admin-muted">No files attached to this brief.</p>}
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                    <label className="button button-ghost" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 7 }}><Upload size={14} /> {selectedFiles[brief.id]?.name || "Choose file to share"}<input type="file" hidden accept=".pdf,.zip,.png,.jpg,.jpeg,.webp,.gif,.txt" onChange={(event) => setSelectedFiles((previous) => ({ ...previous, [brief.id]: event.target.files?.[0] }))} /></label>
                    {selectedFiles[brief.id] && <button type="button" className="button button-primary" disabled={shareAsset.isPending} onClick={() => shareFile(brief.id)}>{shareAsset.isPending ? "Sharing..." : "Share with client"}</button>}
                  </div>
                  {shareErrors[brief.id] && <p className="form-error" style={{ marginTop: 8 }}>{shareErrors[brief.id]}</p>}
                  {deleteBriefError[brief.id] && <p className="form-error" style={{ marginTop: 8 }}>{deleteBriefError[brief.id]}</p>}
                </section>
                <section><span className="eyebrow">Client / delivery chat</span>{conversation.length ? <div className="admin-chat-thread">{conversation.map((event: any) => <div key={event.id} className={`admin-chat-message ${event.kind === "admin_reply" || event.kind === "milestone" ? "from-admin" : "from-client"}`}><strong>{event.kind === "admin_reply" || event.kind === "milestone" ? "Zyvenox Lab" : brief.clientName}</strong><p>{event.description}</p><small>{event.title} · {new Date(event.createdAt).toLocaleString()}</small></div>)}</div> : <p className="admin-muted">No chat messages yet.</p>}<div className="brief-reply-row"><input value={replies[brief.id] ?? ""} onChange={(e) => setReplies({ ...replies, [brief.id]: e.target.value })} placeholder="Reply to this client..." /><button type="button" className="button button-ghost" disabled={!replies[brief.id]?.trim() || replyMutation.isPending} onClick={() => replyMutation.mutate({ briefId: brief.id, replyText: replies[brief.id] })}>Reply</button></div></section>
              </div>
            </div>
          );
        })}
        {briefs.length === 0 && <div className="admin-empty">No client briefs submitted yet.</div>}
      </div>
    </div>
  );
}

function ClientDirectory({ clients }: { clients: any[] }) {
  const [search, setSearch] = useState("");
  const utils = trpc.useUtils();
  const statusMutation = trpc.admin.updateClientStatus.useMutation({ onSuccess: () => void utils.admin.clientDirectory.invalidate() });
  const resetMutation = trpc.admin.adminSendResetEmail.useMutation();
  const [deleteClientError, setDeleteClientError] = useState<Record<number, string>>({});
  const deleteClientMutation = trpc.admin.deleteClient.useMutation({ onSuccess: () => void utils.admin.clientDirectory.invalidate(), onError: (error, variables) => setDeleteClientError((previous) => ({ ...previous, [variables.clientId]: error.message })) });
  const filtered = clients.filter((client) => `${client.name} ${client.email} ${client.company ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="brief-management glass-card"><div className="editor-header"><div><span className="eyebrow">Client access / approval queue</span><h2>Client accounts</h2><p className="admin-help-text">Approve new signup requests before portal access. Account passwords are hashed and intentionally unavailable to administrators.</p></div><input aria-label="Search client accounts" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, company" /></div><div className="client-directory-grid">{filtered.map((client) => <article key={client.id} className="client-directory-card"><div className="client-directory-head"><span className="portal-summary-icon"><UserRound size={17} /></span><div><h3>{client.name}</h3><p>{client.email}</p></div><span className={`brief-badge ${client.status}`}>{client.status === "pending" ? "Awaiting approval" : client.status}</span></div><div className="client-directory-meta"><span><small>Company</small>{client.company || "Independent client"}</span><span><small>Signup date</small>{new Date(client.createdAt).toLocaleDateString()}</span><span><small>Password reset requests</small>{client.resetCount}</span></div>{client.assets?.length > 0 && <div className="client-directory-assets"><span className="eyebrow">Uploaded client files ({client.assets.length})</span><div>{client.assets.map((asset: any) => <a key={asset.id} href={asset.fileUrl} download={asset.fileName}>{asset.fileName}<small>{asset.briefId ? `Brief #${asset.briefId}` : "Project vault"} · {(asset.fileSize / 1024).toFixed(1)} KB</small></a>)}</div></div>}{client.hasRequestedReset && <div className="admin-notice"><Mail size={14} />Reset requested {client.lastResetAt ? new Date(client.lastResetAt).toLocaleString() : "recently"}</div>}<div className="client-directory-actions"><select value={client.status} onChange={(e) => statusMutation.mutate({ clientId: client.id, status: e.target.value as "pending" | "active" | "suspended" })} aria-label={`Account status for ${client.email}`}><option value="pending">Pending approval</option><option value="active">Active / approved</option><option value="suspended">Suspended</option></select><button type="button" className="button button-ghost" onClick={() => resetMutation.mutate({ clientId: client.id })}>Send reset email</button><button type="button" className="client-directory-delete-btn" disabled={deleteClientMutation.isPending} onClick={() => { if (window.confirm(`Permanently delete client account ${client.email}? All associated briefs, chat logs, reset tokens, attached files, and local media will be removed from the database and storage.`)) { setDeleteClientError((previous) => ({ ...previous, [client.id]: "" })); deleteClientMutation.mutate({ clientId: client.id }); } }}><Trash2 size={13} /> {deleteClientMutation.isPending ? "Deleting permanently..." : "Permanently delete account"}</button>{deleteClientError[client.id] && <p className="form-error" style={{ gridColumn: "1 / -1", margin: "8px 0 0" }}>{deleteClientError[client.id]}</p>}</div></article>)}</div>{filtered.length === 0 && <div className="admin-empty">No client accounts match this search.</div>}</div>;
}

function Overview({ data, onSelect }: { data: any; onSelect: (res: Resource) => void }) {
  const today = useMemo(() => new Date(), []);
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29),
    to: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
  });
  const analyticsInput = useMemo(() => dateRange.from && dateRange.to ? {
    startDate: new Date(dateRange.from.getFullYear(), dateRange.from.getMonth(), dateRange.from.getDate(), 0, 0, 0, 0).toISOString(),
    endDate: new Date(dateRange.to.getFullYear(), dateRange.to.getMonth(), dateRange.to.getDate(), 23, 59, 59, 999).toISOString(),
  } : undefined, [dateRange.from?.getTime(), dateRange.to?.getTime()]);
  const { data: media = [] } = trpc.admin.mediaLibrary.useQuery(undefined, { staleTime: 15_000 });
  const { data: visitors = [] } = trpc.admin.visitorAnalytics.useQuery(analyticsInput, { staleTime: 60_000 });
  const services = data?.services ?? [];
  const projects = data?.projects ?? [];
  const portfolio = data?.portfolioItems ?? [];
  const team = data?.teamMembers ?? [];
  const stats = data?.successStats ?? [];
  const contacts = data?.contactEntries ?? [];
  const totalContent = services.length + projects.length + portfolio.length + team.length + stats.length + contacts.length;
  const publishedProjects = projects.filter((project: any) => Number(project.featured) === 1).length;
  const portfolioWithImages = portfolio.filter((item: any) => Boolean(localMediaPath(item.mediaUrl))).length;
  const totalVisitors = visitors.reduce((sum: number, item: any) => sum + item.visitors, 0);

  const chartData = [
    { name: "Services", value: services.length, color: "#67e8f9" },
    { name: "Projects", value: projects.length, color: "#38bdf8" },
    { name: "Portfolio", value: portfolio.length, color: "#a78bfa" },
    { name: "Team", value: team.length, color: "#fbbf24" },
  ];

  return (
    <div className="overview-dashboard">
      <section className="overview-welcome glass-card">
        <div>
          <span className="eyebrow">Production operations / visitor &amp; content analytics</span>
          <h2>Zyvenox Lab studio overview</h2>
          <p>Monitor real visitor trends over the past 30 days alongside the live content footprint of your agency website. All metrics update instantly as clients browse services or submit briefs.</p>
        </div>
        <div className="overview-actions"><button className="button button-primary" onClick={() => onSelect("media")}><FileImage size={15} />Manage media</button><button className="button button-ghost" onClick={() => onSelect("portfolio")}><ImagePlus size={15} />Edit portfolio</button></div>
      </section>
      <section className="overview-kpi-grid" aria-label="Content and visitor summary">
        {[
          { label: "30-Day Visitors", value: totalVisitors.toLocaleString(), copy: "Unique traffic volume", res: "overview" as Resource },
          { label: "Published projects", value: `${publishedProjects}/${projects.length || 0}`, copy: "Featured case studies", res: "projects" as Resource },
          { label: "Portfolio profiles", value: portfolio.length, copy: `${portfolioWithImages} with local media`, res: "portfolio" as Resource },
          { label: "Local media files", value: media.length, copy: "Stored on this server", res: "media" as Resource },
        ].map((item) => <button key={item.label} className="overview-kpi-card" onClick={() => onSelect(item.res)}><span>{item.label}</span><strong>{item.value}</strong><small>{item.copy}</small></button>)}
      </section>
      <article className="overview-chart-card glass-card" style={{ minHeight: 420 }}>
        <div className="overview-chart-heading">
          <div>
            <span className="eyebrow">Traffic telemetry</span>
            <h3>Visitor trends &amp; page views</h3>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <button type="button" className="button button-ghost analytics-range-trigger"><CalendarDays size={15} />{dateRange.from && dateRange.to ? `${dateRange.from.toLocaleDateString()} – ${dateRange.to.toLocaleDateString()}` : "Choose date range"}</button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-auto p-0">
              <Calendar mode="range" numberOfMonths={2} selected={dateRange as any} onSelect={(next) => setDateRange((next as any) ?? {})} defaultMonth={dateRange.from} disabled={{ after: new Date() }} />
            </PopoverContent>
          </Popover>
        </div>
        <div className="overview-chart" style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={visitors} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="visitorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.16)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(56,189,248,.35)", borderRadius: 10, color: "#f8fafc" }} />
              <Area type="monotone" dataKey="visitors" name="Unique Visitors" stroke="#38bdf8" strokeWidth={2} fillOpacity={1} fill="url(#visitorGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>
      <section className="overview-chart-grid">
        <article className="overview-chart-card glass-card"><div className="overview-chart-heading"><div><span className="eyebrow">Editorial footprint</span><h3>What the site is made of</h3></div><span className="chart-caption">{totalContent} records</span></div><div className="overview-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.16)" vertical={false} /><XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(103,232,249,.35)", borderRadius: 10, color: "#f8fafc" }} /><Bar dataKey="value" radius={[6, 6, 0, 0]}>{chartData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Bar></BarChart></ResponsiveContainer></div></article>
        <article className="overview-chart-card glass-card"><div className="overview-chart-heading"><div><span className="eyebrow">Content coverage</span><h3>Portfolio media readiness</h3></div><span className="chart-caption">{portfolioWithImages} of {portfolio.length} ready</span></div><div className="overview-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={[{ name: "With local media", value: portfolioWithImages }, { name: "Pending media", value: Math.max(0, portfolio.length - portfolioWithImages) }]} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="78%" paddingAngle={3}><Cell fill="#22d3ee" /><Cell fill="#334155" /></Pie><Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(103,232,249,.35)", borderRadius: 10, color: "#f8fafc" }} /></PieChart></ResponsiveContainer></div><div className="overview-legend"><span><i style={{ background: "#22d3ee" }} />With local media: <strong>{portfolioWithImages}</strong></span><span><i style={{ background: "#334155" }} />Pending media: <strong>{Math.max(0, portfolio.length - portfolioWithImages)}</strong></span></div></article>
      </section>
    </div>
  );
}
