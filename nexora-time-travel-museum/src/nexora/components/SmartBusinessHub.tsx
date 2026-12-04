// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bot,
  CalendarClock,
  FileSearch,
  Image as ImageIcon,
  Inbox,
  MailCheck,
  Search,
  Upload,
  Video,
  X,
  Zap,
} from 'lucide-react';

type BusinessModuleKey = 'support' | 'reservation' | 'email' | 'triage' | 'analytics';

interface BusinessModuleConfig {
  key: BusinessModuleKey;
  label: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  defaultContext: string;
  defaultInput: string;
}

const BUSINESS_MODULES: BusinessModuleConfig[] = [
  {
    key: 'support',
    label: 'Customer Support',
    title: 'Automated Customer Support',
    description: 'Instant, context-aware resolution across chat, web, and messaging channels.',
    icon: Bot,
    defaultContext: 'Kouture Luxury Commerce · VIP Membership Tier',
    defaultInput: 'My order #KT-88412 arrived in Milan without the custom garment bag. I have an event tomorrow night—what are my options?',
  },
  {
    key: 'reservation',
    label: 'Reservations',
    title: 'Smart Reservation Management',
    description: 'Real-time table, clinic suite, and fleet slot optimization with automated reminders.',
    icon: CalendarClock,
    defaultContext: 'Aura Prime Restaurant · Friday Evening Service',
    defaultInput: 'Requesting a quiet table for 4 guests around 8:30 PM this Friday, one guest has a shellfish allergy and we want wine pairing.',
  },
  {
    key: 'email',
    label: 'Email Responses',
    title: 'Automatic Email Responses',
    description: 'Executive-grade replies drafted and routed in seconds from your CRM context.',
    icon: MailCheck,
    defaultContext: 'NOVARA Consulting · Inbound Enterprise Inquiry',
    defaultInput: 'Hi team, we run 14 aesthetic clinics and need a centralized booking platform + AI concierge before Q2. Can we review scope and timelines?',
  },
  {
    key: 'triage',
    label: 'Request Management',
    title: 'Customer Request Management',
    description: 'Classify, prioritize, and assign inbound requests to the right team automatically.',
    icon: Inbox,
    defaultContext: 'Veloce Aviation · Operations Desk',
    defaultInput: 'Urgent: Client tail #N400V needs customs clearance updated for Geneva arrival shifted 2 hours earlier plus chauffeured transfer.',
  },
  {
    key: 'analytics',
    label: 'Business Analytics',
    title: 'Business Analytics & Forecasting',
    description: 'Synthesize live conversion, ticket deflection, and revenue signals into clear next steps.',
    icon: BarChart3,
    defaultContext: 'Monthly Snapshot: Visits 48,200 | Checkout Conv. 4.1% (+0.9%) | Support Deflection 84% | Avg. Ticket $620',
    defaultInput: 'Mobile checkout drop-off rose 6% on step 2 while AI concierge-assisted sessions converted at 3.2x baseline. Recommend top 3 actions.',
  },
];

function fileToBase64(file: File): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
      resolve({
        base64,
        mimeType: file.type || 'image/png',
        previewUrl: result,
      });
    };
    reader.onerror = () => reject(new Error('Failed to read uploaded file.'));
    reader.readAsDataURL(file);
  });
}

export const SmartBusinessHub: React.FC = () => {
  // Smart Business AI State (Gemini 4 Hydrogen)
  const [activeModule, setActiveModule] = useState<BusinessModuleKey>('support');
  const currentModule = BUSINESS_MODULES.find((m) => m.key === activeModule) || BUSINESS_MODULES[0];
  const [bizInput, setBizInput] = useState(currentModule.defaultInput);
  const [bizOutput, setBizOutput] = useState('');
  const [bizError, setBizError] = useState('');
  const [bizLoading, setBizLoading] = useState(false);

  const handleSelectModule = (mod: BusinessModuleConfig) => {
    setActiveModule(mod.key);
    setBizInput(mod.defaultInput);
    setBizOutput('');
    setBizError('');
  };

  const runBusinessAutomation = async () => {
    if (!bizInput.trim()) return;
    setBizLoading(true);
    setBizError('');
    setBizOutput('');
    try {
      const res = await fetch('/api/business-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: activeModule,
          input: bizInput,
          context: currentModule.defaultContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setBizOutput(data.output);
    } catch (err: any) {
      setBizError(err.message || 'Unable to execute AI workflow.');
    } finally {
      setBizLoading(false);
    }
  };

  // Deep Research State
  const [researchPrompt, setResearchPrompt] = useState(
    'Analyze enterprise adoption ROI of autonomous AI customer support and n8n workflow orchestration in 2026.'
  );
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchStatus, setResearchStatus] = useState('');
  const [researchError, setResearchError] = useState('');
  const [researchData, setResearchData] = useState<{
    output: string;
    thoughts: string[];
    searches: string[];
  } | null>(null);
  const pollRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const startDeepResearch = async () => {
    if (!researchPrompt.trim()) return;
    if (pollRef.current) clearInterval(pollRef.current);

    setResearchLoading(true);
    setResearchError('');
    setResearchData(null);
    setResearchStatus('Initializing Gemini Deep Research agent...');

    try {
      const res = await fetch('/api/research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: researchPrompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start research');

      const interactionId = data.interactionId;
      setResearchStatus('Agent querying web sources & synthesizing cited brief...');

      pollRef.current = window.setInterval(async () => {
        try {
          const statusRes = await fetch(`/api/research/status/${interactionId}`);
          const statusData = await statusRes.json();
          if (!statusRes.ok) {
            throw new Error(statusData.error || 'Polling error');
          }

          if (statusData.thoughts?.length || statusData.searches?.length) {
            setResearchData({
              output: statusData.output || '',
              thoughts: statusData.thoughts || [],
              searches: statusData.searches || [],
            });
          }

          if (statusData.status === 'completed') {
            if (pollRef.current) clearInterval(pollRef.current);
            setResearchData({
              output: statusData.output || '',
              thoughts: statusData.thoughts || [],
              searches: statusData.searches || [],
            });
            setResearchLoading(false);
            setResearchStatus('');
          } else if (statusData.status === 'failed') {
            if (pollRef.current) clearInterval(pollRef.current);
            setResearchLoading(false);
            setResearchStatus('');
            setResearchError(statusData.error || 'Deep research task failed.');
          }
        } catch (err: any) {
          if (pollRef.current) clearInterval(pollRef.current);
          setResearchLoading(false);
          setResearchStatus('');
          setResearchError(err.message || 'Network error during research polling.');
        }
      }, 4500);
    } catch (err: any) {
      setResearchLoading(false);
      setResearchStatus('');
      setResearchError(err.message || 'Unable to launch Deep Research.');
    }
  };

  // Creative Studio (Nano Banana 2.1 + Omni 1.2 Flash)
  const [studioMode, setStudioMode] = useState<'image' | 'video'>('image');
  const [studioPrompt, setStudioPrompt] = useState(
    'Minimalist luxury fintech flagship showroom in obsidian glass and brushed silver, subtle electric violet rim lighting'
  );
  const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [uploadedImage, setUploadedImage] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
    name: string;
  } | null>(null);
  const [studioLoading, setStudioLoading] = useState(false);
  const [studioError, setStudioError] = useState('');
  const [generatedMedia, setGeneratedMedia] = useState<{ type: 'image' | 'video'; url: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const encoded = await fileToBase64(file);
      setUploadedImage({ ...encoded, name: file.name });
      setStudioError('');
    } catch (err: any) {
      setStudioError(err.message || 'Failed to load photo.');
    }
  };

  const runCreativeStudio = async () => {
    setStudioLoading(true);
    setStudioError('');
    setGeneratedMedia(null);
    try {
      const endpoint = studioMode === 'image' ? '/api/generate-image' : '/api/generate-video';
      const payload =
        studioMode === 'image'
          ? {
              prompt: studioPrompt,
              imageBase64: uploadedImage?.base64,
              mimeType: uploadedImage?.mimeType,
              aspectRatio: '16:9',
            }
          : {
              prompt: studioPrompt,
              imageBase64: uploadedImage?.base64,
              mimeType: uploadedImage?.mimeType,
              aspectRatio: videoAspectRatio,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Media generation failed');

      const mime = data.mimeType || (studioMode === 'image' ? 'image/png' : 'video/mp4');
      setGeneratedMedia({
        type: studioMode,
        url: `data:${mime};base64,${data.base64}`,
      });
    } catch (err: any) {
      setStudioError(err.message || 'Unable to generate media asset.');
    } finally {
      setStudioLoading(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* 1. Interactive Smart Business Experience (5 Pillars) */}
      <div className="rounded-2xl bg-[#0B0B14] border border-white/10 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <p className="text-xs font-medium text-violet-300 mb-1">Interactive AI Operations Simulator</p>
            <h3 className="text-2xl font-bold text-white">Autonomous Enterprise Suite</h3>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10">
            {BUSINESS_MODULES.map((mod) => {
              const Icon = mod.icon;
              const active = mod.key === activeModule;
              return (
                <button
                  key={mod.key}
                  type="button"
                  onClick={() => handleSelectModule(mod)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                    active ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon size={14} />
                  {mod.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-white">{currentModule.title}</span>
              <span className="font-mono">{currentModule.defaultContext}</span>
            </div>
            <p className="text-sm text-slate-400">{currentModule.description}</p>
            <textarea
              rows={4}
              value={bizInput}
              onChange={(e) => setBizInput(e.target.value)}
              className="w-full rounded-xl bg-[#05050A] border border-white/10 p-4 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors resize-none"
              placeholder="Enter an inbound customer message, reservation request, or metric snapshot..."
            />
            <button
              type="button"
              onClick={runBusinessAutomation}
              disabled={bizLoading}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              <Zap size={15} />
              {bizLoading ? 'Processing Workflow...' : `Run ${currentModule.label} AI`}
            </button>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl bg-[#05050A] border border-white/10 p-5 min-h-[220px] flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-white/10 mb-3">
                <span>Execution Output</span>
                <span className="font-mono tabular-nums">Gemini 4 Hydrogen</span>
              </div>

              {bizError && (
                <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/30 text-rose-200 text-xs leading-relaxed">
                  {bizError}
                </div>
              )}

              {!bizError && !bizOutput && !bizLoading && (
                <p className="text-sm text-slate-500 my-auto">
                  Select any operational pillar and click Run to watch NOVARA automate customer support, reservations, email replies, triage, or analytics live.
                </p>
              )}

              {bizLoading && (
                <div className="my-auto text-xs font-mono text-violet-300">
                  Executing structured inference and drafting response...
                </div>
              )}

              {bizOutput && (
                <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto pr-1">
                  {bizOutput}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Autonomous Deep Research & Multimodal Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Deep Research Console */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#0B0B14] border border-white/10 flex flex-col space-y-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300">
                <FileSearch size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Autonomous Deep Research</h3>
                <p className="text-xs text-slate-400">Multi-step market intelligence · deep-research-preview-04-2026</p>
              </div>
            </div>
          </div>

          <textarea
            value={researchPrompt}
            onChange={(e) => setResearchPrompt(e.target.value)}
            rows={3}
            className="w-full rounded-xl bg-[#05050A] border border-white/10 p-4 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors resize-none"
            placeholder="Enter a competitive intelligence or industry research prompt..."
          />

          <button
            type="button"
            onClick={startDeepResearch}
            disabled={researchLoading}
            className="w-full py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold text-xs transition-colors inline-flex items-center justify-center gap-2"
          >
            <Search size={15} />
            {researchLoading ? 'Running Deep Research...' : 'Launch Deep Research'}
          </button>

          {researchStatus && (
            <div className="p-3.5 rounded-xl bg-violet-950/30 border border-violet-500/30 text-violet-200 text-xs font-mono">
              {researchStatus}
            </div>
          )}

          {researchError && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-200 text-xs leading-relaxed">
              {researchError}
            </div>
          )}

          {researchData && (
            <div className="p-4 rounded-xl bg-[#05050A] border border-white/10 space-y-3 max-h-80 overflow-y-auto">
              {researchData.searches.length > 0 && (
                <div className="text-xs text-slate-400 space-y-1 pb-2 border-b border-white/10">
                  <div className="font-semibold text-sky-300">Queries Executed</div>
                  {researchData.searches.map((q, i) => (
                    <div key={i} className="font-mono text-[11px]">· {q}</div>
                  ))}
                </div>
              )}
              {researchData.thoughts.length > 0 && (
                <div className="text-xs text-slate-400 space-y-1 pb-2 border-b border-white/10">
                  <div className="font-semibold text-violet-300">Reasoning Progress</div>
                  {researchData.thoughts.map((t, i) => (
                    <div key={i} className="text-[12px]">{t}</div>
                  ))}
                </div>
              )}
              {researchData.output && (
                <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {researchData.output}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Create/Edit Image + Photo-to-Video Studio */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#0B0B14] border border-white/10 flex flex-col space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-300">
                {studioMode === 'image' ? <ImageIcon size={20} /> : <Video size={20} />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Creative Asset Studio</h3>
                <p className="text-xs text-slate-400">
                  {studioMode === 'image'
                    ? 'Create & edit images · gemini-nano-banana-2.1'
                    : 'Animate photos into video · gemini-omni-1.2-flash'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/10 self-start">
              <button
                type="button"
                onClick={() => {
                  setStudioMode('image');
                  setStudioError('');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  studioMode === 'image' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                Create & Edit Image
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudioMode('video');
                  setStudioError('');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  studioMode === 'video' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                Animate to Video
              </button>
            </div>
          </div>

          {/* Photo upload for Image Edit or Video Animation */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#05050A] border border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-colors inline-flex items-center gap-2 shrink-0"
              >
                <Upload size={14} />
                {uploadedImage ? 'Replace Photo' : 'Upload Reference Photo'}
              </button>
              <span className="text-xs text-slate-400 truncate">
                {uploadedImage
                  ? uploadedImage.name
                  : studioMode === 'image'
                    ? 'Optional: upload photo to edit'
                    : 'Upload photo to animate into video'}
              </span>
            </div>

            {uploadedImage && (
              <div className="flex items-center gap-2">
                <img
                  src={uploadedImage.previewUrl}
                  alt="Uploaded reference"
                  className="w-9 h-9 rounded-lg object-cover border border-white/15"
                />
                <button
                  type="button"
                  onClick={() => setUploadedImage(null)}
                  aria-label="Remove uploaded photo"
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          {studioMode === 'video' && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Video Aspect Ratio</span>
              <div className="flex gap-1.5 p-1 rounded-lg bg-white/5 border border-white/10">
                {(['16:9', '9:16'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setVideoAspectRatio(ratio)}
                    className={`px-3 py-1 rounded-md font-mono transition-colors ${
                      videoAspectRatio === ratio ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {ratio} {ratio === '16:9' ? 'Landscape' : 'Portrait'}
                  </button>
                ))}
              </div>
            </div>
          )}

          <textarea
            value={studioPrompt}
            onChange={(e) => setStudioPrompt(e.target.value)}
            rows={3}
            className="w-full rounded-xl bg-[#05050A] border border-white/10 p-4 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors resize-none"
            placeholder={
              studioMode === 'image'
                ? 'Describe the image to create or how to edit your uploaded photo...'
                : 'Describe the camera motion and atmospheric animation for your video...'
            }
          />

          <button
            type="button"
            onClick={runCreativeStudio}
            disabled={studioLoading}
            className="w-full py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-semibold text-xs transition-colors inline-flex items-center justify-center gap-2"
          >
            {studioMode === 'image' ? <ImageIcon size={15} /> : <Video size={15} />}
            {studioLoading
              ? studioMode === 'image'
                ? 'Rendering High-Res Asset...'
                : 'Animating Video Clip...'
              : studioMode === 'image'
                ? uploadedImage
                  ? 'Edit Uploaded Image'
                  : 'Generate Image'
                : `Animate Video (${videoAspectRatio})`}
          </button>

          {studioError && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-200 text-xs leading-relaxed">
              {studioError}
            </div>
          )}

          {generatedMedia && !studioLoading && (
            <div className="rounded-xl overflow-hidden border border-white/15 bg-black">
              {generatedMedia.type === 'image' ? (
                <img src={generatedMedia.url} alt="Generated agency asset" className="w-full h-64 object-cover" />
              ) : (
                <video src={generatedMedia.url} controls autoPlay loop className="w-full max-h-72 object-contain mx-auto" />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
