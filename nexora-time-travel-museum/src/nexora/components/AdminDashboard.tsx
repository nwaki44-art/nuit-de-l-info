import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  FolderKanban,
  Inbox,
  Layers,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { ContactRequestItem, usePlatform } from '../context/PlatformContext';
import { ChallengeCategory, ChallengeDifficulty, ChallengeItem } from '../data/challenges';
import { ShowcaseProject } from './ProjectPreviewModal';

type AdminTab = 'challenges' | 'projects' | 'requests' | 'settings';

interface AdminDashboardProps {
  onExitAdmin: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onExitAdmin }) => {
  const {
    challenges,
    projects,
    contactRequests,
    config,
    addChallenge,
    updateChallenge,
    deleteChallenge,
    addProject,
    updateProject,
    deleteProject,
    updateContactStatus,
    deleteContactRequest,
    updateConfig,
    resetPlatformDefaults,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState<AdminTab>('challenges');
  const [searchTerm, setSearchTerm] = useState('');
  const [requestStatusFilter, setRequestStatusFilter] = useState<
    'All' | ContactRequestItem['status']
  >('All');
  const [selectedRequest, setSelectedRequest] = useState<ContactRequestItem | null>(null);

  // Challenge Modal Form
  const [editingChallenge, setEditingChallenge] = useState<ChallengeItem | null>(null);
  const [challengeModalOpen, setChallengeModalOpen] = useState(false);
  const [cForm, setCForm] = useState({
    title: '',
    partner: '',
    edition: 'Nuit de l’Info 2026',
    sourceUrl: 'https://www.nuitdelinfo.com',
    category: 'AI & Agents' as ChallengeCategory,
    difficulty: 'Architect' as ChallengeDifficulty,
    tagline: '',
    overview: '',
    objectivesText: '',
  });

  // Project Modal Form
  const [editingProject, setEditingProject] = useState<ShowcaseProject | null>(null);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [pForm, setPForm] = useState({
    title: '',
    category: '',
    metric: '',
    desc: '',
    image: '/__l5e/assets-v1/b0ee737a-9131-43ea-8632-12bc436265b2/showcase_ai_assistant_1796336433994.jpg',
    techText: 'React, TypeScript, Three.js',
  });

  // Settings Form
  const [settingsPhone, setSettingsPhone] = useState(config.whatsappNumber);
  const [settingsMsg, setSettingsMsg] = useState(config.whatsappDefaultMessage);
  const [settingsWelcome, setSettingsWelcome] = useState(config.assistantWelcome);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  const openNewChallenge = () => {
    setEditingChallenge(null);
    setCForm({
      title: '',
      partner: '',
      edition: 'Nuit de l’Info 2026',
      sourceUrl: 'https://www.nuitdelinfo.com',
      category: 'AI & Agents',
      difficulty: 'Architect',
      tagline: '',
      overview: '',
      objectivesText: 'Objective 1: Core requirement\nObjective 2: Accessibility & verification',
    });
    setChallengeModalOpen(true);
  };

  const openEditChallenge = (ch: ChallengeItem) => {
    setEditingChallenge(ch);
    setCForm({
      title: ch.title,
      partner: ch.partner,
      edition: ch.edition,
      sourceUrl: ch.sourceUrl,
      category: ch.category,
      difficulty: ch.difficulty,
      tagline: ch.tagline,
      overview: ch.overview,
      objectivesText: ch.objectives.map((o) => `${o.title}: ${o.detail}`).join('\n'),
    });
    setChallengeModalOpen(true);
  };

  const saveChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedObjectives = cForm.objectivesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const colon = line.indexOf(':');
        return {
          id: `${editingChallenge?.id || 'ch'}-obj-${Date.now()}-${idx}`,
          title: colon > 0 ? line.slice(0, colon).trim() : line,
          detail: colon > 0 ? line.slice(colon + 1).trim() : 'Verified deliverable criterion.',
        };
      });

    if (editingChallenge) {
      updateChallenge(editingChallenge.id, {
        title: cForm.title,
        partner: cForm.partner,
        edition: cForm.edition,
        sourceUrl: cForm.sourceUrl,
        category: cForm.category,
        difficulty: cForm.difficulty,
        tagline: cForm.tagline,
        overview: cForm.overview,
        objectives: parsedObjectives.length > 0 ? parsedObjectives : editingChallenge.objectives,
      });
    } else {
      const slug = cForm.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const nextIndex = challenges.length + 1 < 10 ? `0${challenges.length + 1}` : `${challenges.length + 1}`;
      addChallenge({
        id: `${slug || 'challenge'}-${Date.now()}`,
        index: nextIndex,
        slug: `${slug || 'challenge'}-${Date.now()}`,
        title: cForm.title,
        partner: cForm.partner || 'Nuit de l’Info Partner',
        edition: cForm.edition,
        sourceUrl: cForm.sourceUrl,
        category: cForm.category,
        difficulty: cForm.difficulty,
        duration: 'Official Challenge',
        points: 500,
        accentHex: '#8B5CF6',
        tagline: cForm.tagline,
        overview: cForm.overview,
        scenario: cForm.overview,
        objectives: parsedObjectives,
        constraints: ['Verified functional submission'],
        deliverables: ['Deployed application & source repository'],
        recommendedStack: ['React', 'TypeScript'],
      });
    }
    setChallengeModalOpen(false);
  };

  const openNewProject = () => {
    setEditingProject(null);
    setPForm({
      title: '',
      category: 'Digital Flagship',
      metric: '+100% Engagement',
      desc: '',
      image: '/__l5e/assets-v1/b0ee737a-9131-43ea-8632-12bc436265b2/showcase_ai_assistant_1796336433994.jpg',
      techText: 'React, TypeScript, Three.js',
    });
    setProjectModalOpen(true);
  };

  const openEditProject = (p: ShowcaseProject) => {
    setEditingProject(p);
    setPForm({
      title: p.title,
      category: p.category,
      metric: p.metric,
      desc: p.desc,
      image: p.image,
      techText: p.tech.join(', '),
    });
    setProjectModalOpen(true);
  };

  const saveProject = (e: React.FormEvent) => {
    e.preventDefault();
    const tech = pForm.techText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingProject) {
      updateProject(editingProject.id, {
        title: pForm.title,
        category: pForm.category,
        metric: pForm.metric,
        desc: pForm.desc,
        image: pForm.image,
        tech,
      });
    } else {
      addProject({
        id: `proj-${Date.now()}`,
        title: pForm.title,
        category: pForm.category,
        metric: pForm.metric,
        desc: pForm.desc,
        image: pForm.image,
        tech,
      });
    }
    setProjectModalOpen(false);
  };

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateConfig({
      whatsappNumber: settingsPhone.trim(),
      whatsappDefaultMessage: settingsMsg.trim(),
      assistantWelcome: settingsWelcome.trim(),
    });
    setSettingsSavedMsg('Configuration saved and synced across WhatsApp Connect & AI Assistant.');
    window.setTimeout(() => setSettingsSavedMsg(''), 3500);
  };

  const filteredChallenges = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return challenges;
    return challenges.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.partner.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [challenges, searchTerm]);

  const filteredProjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.metric.toLowerCase().includes(q)
    );
  }, [projects, searchTerm]);

  const filteredRequests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return contactRequests.filter((r) => {
      if (requestStatusFilter !== 'All' && r.status !== requestStatusFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.company.toLowerCase().includes(q) ||
        r.referenceCode.toLowerCase().includes(q)
      );
    });
  }, [contactRequests, searchTerm, requestStatusFilter]);

  const tabTitles: Record<AdminTab, string> = {
    challenges: 'Challenges Manager',
    projects: 'Projects Portfolio',
    requests: 'Contact Requests',
    settings: 'WhatsApp & AI Settings',
  };

  return (
    <div className="min-h-screen bg-[#05050A] text-[#F1F5F9] pt-20 flex flex-col lg:flex-row">
      {/* Left Sidebar (260px on desktop) */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#070710] p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-mono text-violet-300">Workspace</div>
              <div className="text-base font-bold text-white">NOVARA Admin</div>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="lg:hidden px-3 py-1.5 rounded-lg bg-white/10 text-xs text-white"
            >
              Exit
            </button>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5" aria-label="Admin sections">
            {([
              { id: 'challenges', label: 'Challenges', icon: Layers, count: challenges.length },
              { id: 'projects', label: 'Projects', icon: FolderKanban, count: projects.length },
              { id: 'requests', label: 'Contact Requests', icon: Inbox, count: contactRequests.length },
              { id: 'settings', label: 'WhatsApp & AI', icon: Settings, count: null },
            ] as const).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSearchTerm('');
                  }}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon size={15} />
                    {item.label}
                  </span>
                  {item.count !== null && (
                    <span className="font-mono tabular-nums text-[11px] opacity-80">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={resetPlatformDefaults}
            className="w-full px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 hover:text-white inline-flex items-center gap-2 transition-colors"
          >
            <RotateCcw size={13} /> Restore Official Defaults
          </button>
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full px-3.5 py-2 rounded-lg border border-white/15 hover:border-violet-400/50 text-xs text-slate-200 hover:text-white inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft size={13} /> Return to Public Site
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 lg:p-10 space-y-6">
        {/* Top Breadcrumb Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <div className="text-xs text-slate-400">
              NOVARA Console <span aria-hidden="true">/</span>{' '}
              <span className="text-slate-200">{tabTitles[activeTab]}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              {tabTitles[activeTab]}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {activeTab === 'challenges' && (
              <button
                type="button"
                onClick={openNewChallenge}
                className="px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Plus size={15} /> Add Challenge
              </button>
            )}
            {activeTab === 'projects' && (
              <button
                type="button"
                onClick={openNewProject}
                className="px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Plus size={15} /> Add Project
              </button>
            )}
          </div>
        </div>

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[#0B0B14] border border-white/10">
            <div className="text-xs text-slate-400">Published Challenges</div>
            <div className="text-2xl font-bold text-white font-mono tabular-nums mt-1">
              {challenges.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#0B0B14] border border-white/10">
            <div className="text-xs text-slate-400">Showcase Projects</div>
            <div className="text-2xl font-bold text-white font-mono tabular-nums mt-1">
              {projects.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#0B0B14] border border-white/10">
            <div className="text-xs text-slate-400">Inbound Requests</div>
            <div className="text-2xl font-bold text-white font-mono tabular-nums mt-1">
              {contactRequests.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#0B0B14] border border-white/10">
            <div className="text-xs text-slate-400">WhatsApp Concierge</div>
            <div className="text-sm font-semibold text-emerald-300 font-mono tabular-nums mt-2 truncate">
              {config.whatsappNumber}
            </div>
          </div>
        </div>

        {/* Search & Filter Toolbar (Challenges / Projects / Requests) */}
        {activeTab !== 'settings' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Filter ${activeTab}...`}
                className="w-full rounded-xl bg-[#0B0B14] border border-white/10 pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            {activeTab === 'requests' && (
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B0B14] border border-white/10">
                {(['All', 'New', 'In Review', 'Resolved'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setRequestStatusFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      requestStatusFilter === status
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 1: CHALLENGES TABLE */}
        {activeTab === 'challenges' && (
          <div className="rounded-xl bg-[#0B0B14] border border-white/10 overflow-x-auto">
            {filteredChallenges.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm text-slate-300">No challenges match your filter.</p>
                <button
                  type="button"
                  onClick={openNewChallenge}
                  className="px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold"
                >
                  Create Challenge
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="py-3 px-4 font-medium">ID</th>
                    <th className="py-3 px-4 font-medium">Title &amp; Partner</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Difficulty</th>
                    <th className="py-3 px-4 font-medium text-right">Objectives</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredChallenges.map((ch) => (
                    <tr key={ch.id} className="hover:bg-white/[0.03] transition-colors h-11">
                      <td className="py-2.5 px-4 font-mono tabular-nums text-slate-400">{ch.index}</td>
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-white">{ch.title}</div>
                        <div className="text-[11px] text-slate-400">{ch.partner}</div>
                      </td>
                      <td className="py-2.5 px-4 text-sky-300">{ch.category}</td>
                      <td className="py-2.5 px-4 text-slate-300">{ch.difficulty}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-300">
                        {ch.objectives.length}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditChallenge(ch)}
                          className="text-violet-300 hover:text-white mr-3 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteChallenge(ch.id)}
                          aria-label={`Delete ${ch.title}`}
                          className="text-rose-400 hover:text-rose-300 inline-flex items-center"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 2: PROJECTS TABLE */}
        {activeTab === 'projects' && (
          <div className="rounded-xl bg-[#0B0B14] border border-white/10 overflow-x-auto">
            {filteredProjects.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm text-slate-300">No projects found.</p>
                <button
                  type="button"
                  onClick={openNewProject}
                  className="px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold"
                >
                  Add First Project
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="py-3 px-4 font-medium">Project</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Impact Metric</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredProjects.map((p) => (
                    <tr key={p.id} className="hover:bg-white/[0.03] transition-colors h-11">
                      <td className="py-2.5 px-4 font-semibold text-white">{p.title}</td>
                      <td className="py-2.5 px-4 text-violet-300">{p.category}</td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-sky-300">{p.metric}</td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditProject(p)}
                          className="text-violet-300 hover:text-white mr-3 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProject(p.id)}
                          aria-label={`Delete ${p.title}`}
                          className="text-rose-400 hover:text-rose-300 inline-flex items-center"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 3: CONTACT REQUESTS QUEUE */}
        {activeTab === 'requests' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 rounded-xl bg-[#0B0B14] border border-white/10 overflow-x-auto">
              {filteredRequests.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <p className="text-sm font-semibold text-white">No Contact Requests Yet</p>
                  <p className="text-xs text-slate-400">
                    Inquiries submitted through the Contact form will appear here immediately for review.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="py-3 px-4 font-medium">Ref</th>
                      <th className="py-3 px-4 font-medium">Client</th>
                      <th className="py-3 px-4 font-medium">Service</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-4 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredRequests.map((req) => (
                      <tr
                        key={req.id}
                        onClick={() => setSelectedRequest(req)}
                        className="hover:bg-white/[0.04] cursor-pointer transition-colors h-11"
                      >
                        <td className="py-2.5 px-4 font-mono tabular-nums text-violet-300">
                          {req.referenceCode}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-white">{req.name}</div>
                          <div className="text-[11px] text-slate-400">{req.email}</div>
                        </td>
                        <td className="py-2.5 px-4 text-slate-300">{req.service}</td>
                        <td className="py-2.5 px-4">
                          <span
                            className={`font-medium ${
                              req.status === 'Resolved'
                                ? 'text-emerald-400'
                                : req.status === 'In Review'
                                  ? 'text-amber-300'
                                  : 'text-sky-300'
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteContactRequest(req.id);
                              if (selectedRequest?.id === req.id) setSelectedRequest(null);
                            }}
                            aria-label={`Delete request ${req.referenceCode}`}
                            className="text-rose-400 hover:text-rose-300"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="lg:col-span-4 rounded-xl bg-[#0B0B14] border border-white/10 p-5 space-y-4">
              <div className="text-xs font-semibold text-white border-b border-white/10 pb-3">
                Request Details
              </div>
              {selectedRequest ? (
                <div className="space-y-3 text-xs">
                  <div className="font-mono text-violet-300">{selectedRequest.referenceCode}</div>
                  <div className="text-sm font-bold text-white">{selectedRequest.name}</div>
                  <div className="text-slate-400">
                    {selectedRequest.email} · {selectedRequest.company || 'Independent'}
                  </div>
                  <div className="text-slate-300">
                    {selectedRequest.service} ({selectedRequest.packageTier} · {selectedRequest.budget})
                  </div>
                  <p className="p-3 rounded-lg bg-[#05050A] border border-white/10 text-slate-300 leading-relaxed">
                    {selectedRequest.requirements}
                  </p>
                  <div>
                    <label className="block text-slate-400 mb-1.5">Update Status</label>
                    <select
                      value={selectedRequest.status}
                      onChange={(e) => {
                        const next = e.target.value as ContactRequestItem['status'];
                        updateContactStatus(selectedRequest.id, next);
                        setSelectedRequest({ ...selectedRequest, status: next });
                      }}
                      className="w-full rounded-lg bg-[#05050A] border border-white/10 px-3 py-2 text-xs text-white"
                    >
                      <option value="New">New</option>
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Select a contact request row to inspect requirements or update status.
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: WHATSAPP & AI SETTINGS */}
        {activeTab === 'settings' && (
          <form
            onSubmit={saveSettings}
            className="max-w-2xl rounded-xl bg-[#0B0B14] border border-white/10 p-6 space-y-5"
          >
            <div>
              <label htmlFor="cfg-wa" className="block text-xs font-medium text-slate-300 mb-1.5">
                Configurable WhatsApp Phone Number (International Format)
              </label>
              <input
                id="cfg-wa"
                type="text"
                required
                value={settingsPhone}
                onChange={(e) => setSettingsPhone(e.target.value)}
                placeholder="+15550192834"
                className="w-full rounded-xl bg-[#05050A] border border-white/10 px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label htmlFor="cfg-msg" className="block text-xs font-medium text-slate-300 mb-1.5">
                Predefined WhatsApp Greeting Message
              </label>
              <textarea
                id="cfg-msg"
                rows={3}
                required
                value={settingsMsg}
                onChange={(e) => setSettingsMsg(e.target.value)}
                className="w-full rounded-xl bg-[#05050A] border border-white/10 p-3.5 text-sm text-white focus:outline-none focus:border-violet-500 resize-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-ai" className="block text-xs font-medium text-slate-300 mb-1.5">
                AI Assistant Initial Greeting
              </label>
              <textarea
                id="cfg-ai"
                rows={3}
                required
                value={settingsWelcome}
                onChange={(e) => setSettingsWelcome(e.target.value)}
                className="w-full rounded-xl bg-[#05050A] border border-white/10 p-3.5 text-sm text-white focus:outline-none focus:border-violet-500 resize-none"
              />
            </div>

            {settingsSavedMsg && (
              <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs">
                {settingsSavedMsg}
              </div>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <Save size={14} /> Save Configuration
            </button>
          </form>
        )}
      </main>

      {/* Challenge Add/Edit Modal */}
      {challengeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="max-w-xl w-full rounded-2xl bg-[#0B0B14] border border-white/15 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {editingChallenge ? 'Edit Challenge' : 'Add Challenge'}
              </h2>
              <button type="button" onClick={() => setChallengeModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={saveChallenge} className="space-y-3 text-xs">
              <input
                required
                value={cForm.title}
                onChange={(e) => setCForm({ ...cForm, title: e.target.value })}
                placeholder="Challenge Title"
                className="w-full rounded-lg bg-[#05050A] border border-white/10 px-3.5 py-2.5 text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  value={cForm.partner}
                  onChange={(e) => setCForm({ ...cForm, partner: e.target.value })}
                  placeholder="Official Partner"
                  className="rounded-lg bg-[#05050A] border border-white/10 px-3.5 py-2.5 text-white"
                />
                <input
                  required
                  value={cForm.edition}
                  onChange={(e) => setCForm({ ...cForm, edition: e.target.value })}
                  placeholder="Edition (e.g. Nuit de l'Info 2026)"
                  className="rounded-lg bg-[#05050A] border border-white/10 px-3.5 py-2.5 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={cForm.category}
                  onChange={(e) => setCForm({ ...cForm, category: e.target.value as ChallengeCategory })}
                  className="rounded-lg bg-[#05050A] border border-white/10 px-3.5 py-2.5 text-white"
                >
                  <option value="National Subject">National Subject</option>
                  <option value="AI & Agents">AI &amp; Agents</option>
                  <option value="UX & Accessibility">UX &amp; Accessibility</option>
                  <option value="Frugal & Offline">Frugal &amp; Offline</option>
                  <option value="Interoperability">Interoperability</option>
                </select>
                <select
                  value={cForm.difficulty}
                  onChange={(e) => setCForm({ ...cForm, difficulty: e.target.value as ChallengeDifficulty })}
                  className="rounded-lg bg-[#05050A] border border-white/10 px-3.5 py-2.5 text-white"
                >
                  <option value="Explorer">Explorer</option>
                  <option value="Builder">Builder</option>
                  <option value="Architect">Architect</option>
                  <option value="Vanguard">Vanguard</option>
                </select>
              </div>
              <input
                required
                value={cForm.tagline}
                onChange={(e) => setCForm({ ...cForm, tagline: e.target.value })}
                placeholder="Short tagline"
                className="w-full rounded-lg bg-[#05050A] border border-white/10 px-3.5 py-2.5 text-white"
              />
              <textarea
                required
                rows={3}
                value={cForm.overview}
                onChange={(e) => setCForm({ ...cForm, overview: e.target.value })}
                placeholder="Challenge description..."
                className="w-full rounded-lg bg-[#05050A] border border-white/10 p-3 text-white resize-none"
              />
              <textarea
                rows={3}
                value={cForm.objectivesText}
                onChange={(e) => setCForm({ ...cForm, objectivesText: e.target.value })}
                placeholder="Objectives (one per line: Title: Detail)"
                className="w-full rounded-lg bg-[#05050A] border border-white/10 p-3 text-white resize-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setChallengeModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/10 text-white">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-violet-600 text-white font-semibold">
                  Save Challenge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Project Add/Edit Modal */}
      {projectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-[#0B0B14] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {editingProject ? 'Edit Project' : 'Add Project'}
              </h2>
              <button type="button" onClick={() => setProjectModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={saveProject} className="space-y-3 text-xs">
              <input
                required
                value={pForm.title}
                onChange={(e) => setPForm({ ...pForm, title: e.target.value })}
                placeholder="Project Title"
                className="w-full rounded-lg bg-[#05050A] border border-white/10 px-3.5 py-2.5 text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  value={pForm.category}
                  onChange={(e) => setPForm({ ...pForm, category: e.target.value })}
                  placeholder="Category"
                  className="rounded-lg bg-[#05050A] border border-white/10 px-3.5 py-2.5 text-white"
                />
                <input
                  required
                  value={pForm.metric}
                  onChange={(e) => setPForm({ ...pForm, metric: e.target.value })}
                  placeholder="Verified Impact Metric"
                  className="rounded-lg bg-[#05050A] border border-white/10 px-3.5 py-2.5 text-white"
                />
              </div>
              <input
                required
                value={pForm.techText}
                onChange={(e) => setPForm({ ...pForm, techText: e.target.value })}
                placeholder="Tech Stack (comma separated)"
                className="w-full rounded-lg bg-[#05050A] border border-white/10 px-3.5 py-2.5 text-white"
              />
              <textarea
                required
                rows={3}
                value={pForm.desc}
                onChange={(e) => setPForm({ ...pForm, desc: e.target.value })}
                placeholder="Project description..."
                className="w-full rounded-lg bg-[#05050A] border border-white/10 p-3 text-white resize-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setProjectModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/10 text-white">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-violet-600 text-white font-semibold">
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
