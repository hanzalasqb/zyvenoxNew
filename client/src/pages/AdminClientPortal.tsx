import { useEffect, useMemo, useState } from "react";
import { Check, Mail, MessageSquareText, ShieldCheck, Trash2, Upload, UserRound } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { isBriefActivityUnread } from "@shared/briefWorkflow";

const briefStatuses = ["Under Review", "Architectural Review", "In Development", "Completed"];

function progressFor(status: string) {
  const index = briefStatuses.indexOf(status);
  return Math.max(8, Math.round((Math.max(0, index) / (briefStatuses.length - 1)) * 100));
}

function clientHasUnread(briefs: any[], client: any) {
  return briefs
    .filter((brief) => brief.clientUserId === client.id || brief.clientEmail === client.email)
    .some((brief) => (brief.activity ?? []).some((event: any) => isBriefActivityUnread(event, "admin")));
}

export default function AdminClientPortal({ clients, briefs }: { clients: any[]; briefs: any[] }) {
  const [search, setSearch] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState<Record<number, string>>({});
  const [selectedFiles, setSelectedFiles] = useState<Record<number, File | undefined>>({});
  const [fileErrors, setFileErrors] = useState<Record<number, string>>({});
  const utils = trpc.useUtils();

  const filteredClients = useMemo(
    () => clients.filter((client) => `${client.name} ${client.email} ${client.company ?? ""}`.toLowerCase().includes(search.toLowerCase())),
    [clients, search],
  );

  useEffect(() => {
    if (selectedClientId === null && clients[0]) setSelectedClientId(clients[0].id);
    if (selectedClientId !== null && !clients.some((client) => client.id === selectedClientId)) setSelectedClientId(clients[0]?.id ?? null);
  }, [clients, selectedClientId]);

  const selectedClient = clients.find((client) => client.id === selectedClientId) ?? filteredClients[0];
  const selectedBriefs = selectedClient
    ? briefs.filter((brief) => brief.clientUserId === selectedClient.id || brief.clientEmail === selectedClient.email)
    : [];

  const markRead = trpc.admin.markBriefRead.useMutation({ onSuccess: () => void utils.admin.allBriefs.invalidate() });
  const replyMutation = trpc.admin.adminBriefReply.useMutation({ onSuccess: () => { setReplyText({}); void utils.admin.allBriefs.invalidate(); } });
  const shareAsset = trpc.admin.adminShareAsset.useMutation({
    onSuccess: () => { setSelectedFiles({}); setFileErrors({}); void utils.admin.allBriefs.invalidate(); },
    onError: (error, variables) => setFileErrors((previous) => ({ ...previous, [variables.briefId]: error.message })),
  });
  const deleteAsset = trpc.admin.adminDeleteAsset.useMutation({ onSuccess: () => void utils.admin.allBriefs.invalidate() });
  const updateStatus = trpc.admin.updateBriefStatus.useMutation({ onSuccess: () => void utils.admin.allBriefs.invalidate() });
  const startProject = trpc.admin.startProject.useMutation({ onSuccess: () => void utils.admin.allBriefs.invalidate() });

  useEffect(() => {
    selectedBriefs.forEach((brief) => {
      if ((brief.activity ?? []).some((event: any) => isBriefActivityUnread(event, "admin"))) markRead.mutate({ briefId: brief.id });
    });
  }, [selectedClientId, briefs]);

  function shareFile(briefId: number) {
    const file = selectedFiles[briefId];
    if (!file) return;
    setFileErrors((previous) => ({ ...previous, [briefId]: "" }));
    if (file.size > 25 * 1024 * 1024) {
      setFileErrors((previous) => ({ ...previous, [briefId]: "Files must be 25MB or smaller." }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const fileBase64 = result.includes(",") ? result.split(",")[1] ?? "" : result;
      shareAsset.mutate({ briefId, fileName: file.name, fileBase64, fileSize: file.size, mimeType: file.type || "application/octet-stream" });
    };
    reader.onerror = () => setFileErrors((previous) => ({ ...previous, [briefId]: "The selected file could not be read." }));
    reader.readAsDataURL(file);
  }

  return (
    <div className="admin-client-portal glass-card">
      <div className="editor-header admin-client-portal-header">
        <div>
          <span className="eyebrow">Unified client workspace</span>
          <h2>Client portal control room</h2>
          <p className="admin-help-text">Select any client to see their project briefs, unread conversations, uploads, replies, and delivery progress in one WhatsApp-style workspace.</p>
        </div>
        <div className="admin-client-portal-count"><strong>{clients.length}</strong><span>client accounts</span></div>
      </div>

      <div className="admin-client-portal-layout">
        <aside className="admin-client-portal-list" aria-label="Client portal accounts">
          <label className="admin-client-search"><span className="eyebrow">Find a client</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or email" /></label>
          <div className="admin-client-list-items">
            {filteredClients.map((client) => {
              const clientBriefs = briefs.filter((brief) => brief.clientUserId === client.id || brief.clientEmail === client.email);
              const unread = clientHasUnread(briefs, client);
              return <button type="button" key={client.id} className={`admin-client-list-item ${selectedClient?.id === client.id ? "active" : ""}`} onClick={() => setSelectedClientId(client.id)}>
                <span className="portal-summary-icon"><UserRound size={16} /></span>
                <span className="admin-client-list-copy"><strong>{client.name}</strong><small>{client.email}</small><em>{clientBriefs.length ? `${clientBriefs.length} brief${clientBriefs.length === 1 ? "" : "s"}` : "No brief yet"}</em></span>
                {unread && <span className="notification-dot" aria-label={`Unread chat from ${client.name}`} />}
              </button>;
            })}
            {filteredClients.length === 0 && <div className="admin-empty">No clients match this search.</div>}
          </div>
        </aside>

        <section className="admin-client-portal-detail" aria-live="polite">
          {!selectedClient ? <div className="admin-client-portal-empty"><MessageSquareText size={30} /><h3>Select a client to open the workspace</h3><p>Client names, unread chat indicators, shared files, and project conversations will appear here.</p></div> : <>
            <header className="admin-client-detail-header">
              <div className="admin-client-detail-identity"><span className="portal-summary-icon"><UserRound size={19} /></span><div><span className="eyebrow">Client portal account</span><h3>{selectedClient.name}</h3><p><Mail size={13} /> {selectedClient.email}{selectedClient.company ? ` · ${selectedClient.company}` : ""}</p></div></div>
              <span className={`brief-badge ${selectedClient.status}`}>{selectedClient.status === "active" ? "Approved & active" : selectedClient.status}</span>
            </header>

            {selectedBriefs.length === 0 ? <div className="admin-client-portal-empty"><ShieldCheck size={28} /><h3>No project brief linked yet</h3><p>This account is approved, but there is no submitted project brief to attach a project chat or delivery milestone to.</p></div> : <div className="admin-client-brief-stack">
              {selectedBriefs.map((brief) => {
                const conversation = (brief.activity ?? []).filter((event: any) => event.kind !== "submitted");
                const progress = progressFor(brief.status);
                const resources = Array.from(new Map([...(brief.assets ?? []), ...(selectedClient.assets ?? []).filter((asset: any) => asset.briefId === null || asset.briefId === brief.id)].map((asset: any) => [asset.id, asset])).values());
                return <article key={brief.id} className="admin-client-brief-card">
                  <div className="admin-client-brief-topline"><div><span className="eyebrow">Project brief #{brief.id}</span><h3>{brief.projectTitle}</h3><p>{brief.serviceCategory} · {new Date(brief.createdAt).toLocaleDateString()}</p></div><span className={`brief-badge ${brief.status}`}>{brief.status}</span></div>
                  <p className="brief-desc">{brief.briefDescription}</p>
                  <div className="admin-brief-progress"><div><span className="eyebrow">Delivery progress</span><strong>{progress}% complete</strong></div><div className="brief-progress-track"><span style={{ width: `${progress}%` }} /></div><small>{brief.estimatedBudget || "Budget pending"} · {brief.estimatedTimeline || "Timeline pending"}</small></div>
                  <div className="admin-client-brief-actions"><select value={brief.status} onChange={(event) => updateStatus.mutate({ id: brief.id, status: event.target.value, adminNotes: brief.adminNotes ?? "" })} aria-label={`Update status for ${brief.projectTitle}`}>{briefStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</select>{brief.status === "Under Review" && <button type="button" className="button button-primary" onClick={() => startProject.mutate({ briefId: brief.id })}>Start project</button>}<span className="admin-brief-client-meta"><Check size={14} /> Client portal linked</span></div>

                  <div className="admin-client-brief-grid">
                    <section className="admin-client-panel"><div className="admin-client-panel-heading"><div><span className="eyebrow">WhatsApp-style chat</span><h4><MessageSquareText size={15} /> Client conversation</h4></div><span className="admin-client-panel-count">{conversation.length} messages</span></div><div className="admin-chat-thread admin-client-chat-thread">{conversation.length ? conversation.map((event: any) => { const fromAdmin = event.kind === "admin_reply" || event.kind === "milestone"; return <div key={event.id} className={`admin-chat-message ${fromAdmin ? "from-admin" : "from-client"}`}><strong>{fromAdmin ? "Zyvenox Lab" : selectedClient.name}</strong><p>{event.description}</p><small>{event.title} · {new Date(event.createdAt).toLocaleString()}</small></div>; }) : <p className="admin-muted">No messages yet. Your first reply will open the conversation.</p>}</div><div className="brief-reply-row"><input value={replyText[brief.id] ?? ""} onChange={(event) => setReplyText((previous) => ({ ...previous, [brief.id]: event.target.value }))} placeholder="Reply to this client..." onKeyDown={(event) => { if (event.key === "Enter" && replyText[brief.id]?.trim()) replyMutation.mutate({ briefId: brief.id, replyText: replyText[brief.id] }); }} /><button type="button" className="button button-primary" disabled={!replyText[brief.id]?.trim() || replyMutation.isPending} onClick={() => replyMutation.mutate({ briefId: brief.id, replyText: replyText[brief.id] })}>Reply</button></div></section>
                    <section className="admin-client-panel"><div className="admin-client-panel-heading"><div><span className="eyebrow">Shared resources</span><h4><Upload size={15} /> Files from client and admin</h4></div><span className="admin-client-panel-count">{resources.length} files</span></div><ul className="admin-asset-list admin-client-asset-list">{resources.length ? resources.map((asset: any) => <li key={asset.id}><div><a href={asset.fileUrl} download={asset.fileName}>{asset.fileName}</a><small>{asset.uploadedBy === "admin" ? "Shared by Zyvenox Lab" : "Uploaded by client"} · {(asset.fileSize / 1024).toFixed(1)} KB</small></div><button type="button" className="button button-ghost" aria-label={`Delete ${asset.fileName}`} onClick={() => deleteAsset.mutate({ id: asset.id })}><Trash2 size={13} /></button></li>) : <li><span className="admin-muted">No uploaded files for this brief.</span></li>}</ul><div className="admin-client-upload-row"><label className="button button-ghost"><Upload size={14} />{selectedFiles[brief.id]?.name || "Choose file"}<input type="file" hidden onChange={(event) => setSelectedFiles((previous) => ({ ...previous, [brief.id]: event.target.files?.[0] }))} /></label>{selectedFiles[brief.id] && <button type="button" className="button button-primary" disabled={shareAsset.isPending} onClick={() => shareFile(brief.id)}>{shareAsset.isPending ? "Sharing..." : "Share with client"}</button>}</div>{fileErrors[brief.id] && <p className="form-error">{fileErrors[brief.id]}</p>}</section>
                  </div>
                </article>;
              })}
            </div>}
          </>}
        </section>
      </div>
    </div>
  );
}
