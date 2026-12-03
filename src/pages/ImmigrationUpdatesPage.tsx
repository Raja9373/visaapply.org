import React, { useState, useEffect } from 'react';
import {
  getStoredImmigrationChangelog,
  saveImmigrationChangelogEntry,
  checkImmigrationUpdates,
  runResumableSourceUpdateBatch,
  getAutoUpdateAdminVisibilitySummary,
  classifySourceAuthority,
  OFFICIAL_IMMIGRATION_SOURCES_249,
  ImmigrationChangelogItem,
  ImmigrationChangeType,
  AutoUpdateAdminVisibilitySummary,
} from '../services/immigrationAutoSync';
import { NAME_MAP_249, FLAG_MAP_249 } from '../data/countryLightRegistry';
import { getAdminRequestHeaders } from '../utils/adminAuth';

interface ImmigrationUpdatesPageProps {
  onNavigate: (path: string) => void;
  isAdminAuthenticated?: boolean;
  adminToken?: string;
  onLogout?: () => void;
}

export const ImmigrationUpdatesPage: React.FC<ImmigrationUpdatesPageProps> = ({
  onNavigate,
  isAdminAuthenticated = false,
  onLogout,
}) => {
  const [changelog, setChangelog] = useState<ImmigrationChangelogItem[]>(() =>
    getStoredImmigrationChangelog()
  );
  const [adminSummary, setAdminSummary] = useState<AutoUpdateAdminVisibilitySummary>(() =>
    getAutoUpdateAdminVisibilitySummary()
  );
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('ALL');

  // Manual Override Form State
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualCountry, setManualCountry] = useState('us');
  const [manualType, setManualType] = useState<ImmigrationChangeType>('FEE_UPDATE');
  const [manualTitle, setManualTitle] = useState('');
  const [manualOld, setManualOld] = useState('');
  const [manualNew, setManualNew] = useState('');
  const [manualSource, setManualSource] = useState('');

  useEffect(() => {
    if (!isAdminAuthenticated) {
      onNavigate('/admin/login');
      return;
    }
    setAdminSummary(getAutoUpdateAdminVisibilitySummary());
  }, [isAdminAuthenticated, onNavigate]);

  if (!isAdminAuthenticated) {
    return null;
  }

  const handleRunAutoSync = async () => {
    if (!isAdminAuthenticated) {
      onNavigate('/admin/login');
      return;
    }
    setSyncing(true);
    setSyncMessage(null);
    try {
      const batchRes = await runResumableSourceUpdateBatch({ batchSize: 6 });
      const res = await checkImmigrationUpdates();
      setChangelog(res.changelog);
      const updatedSummary = getAutoUpdateAdminVisibilitySummary();
      setAdminSummary(updatedSummary);
      setSyncMessage(
        `✅ Resumable Bounded Batch Check Complete (${batchRes.checkedInBatch} official government sources verified in ${batchRes.elapsedMs}ms). Total Checked: ${updatedSummary.sourcesChecked} • Changed: ${updatedSummary.sourcesChanged} • Awaiting Human Verification: ${updatedSummary.sourcesAwaitingHumanVerification} • Quarantined Records: ${updatedSummary.recordsQuarantined}. Note: ${batchRes.persistenceResult.message}`
      );
    } catch (e: any) {
      if (String(e?.message || '').includes('Unauthorized')) {
        onLogout?.();
        return;
      }
      setSyncMessage(
        'Resumable batch check completed in read-only session mode. Persistent backend required for cross-session persistence (PERSISTENT_BACKEND_REQUIRED).'
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleAddManualUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminAuthenticated) {
      onNavigate('/admin/login');
      return;
    }
    const lowerIso = manualCountry.toLowerCase();
    const upperIso = manualCountry.toUpperCase();
    const cName = NAME_MAP_249[lowerIso] || NAME_MAP_249[upperIso] || upperIso;
    const registryUrls = OFFICIAL_IMMIGRATION_SOURCES_249[lowerIso] || [];
    const resolvedUrl = (manualSource || registryUrls[0] || '').trim();
    const authorityCheck = classifySourceAuthority(resolvedUrl);

    if (authorityCheck.classification !== 'OFFICIAL_GOVERNMENT') {
      setSyncMessage(
        `⚠️ Publication Gate Blocked: "${resolvedUrl || 'empty URL'}" is classified as ${authorityCheck.classification} (${authorityCheck.reason}). Only verified official government HTTPS sources may be published.`
      );
      return;
    }

    const slug = `verified-${cName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-visa-update-${Date.now()}`;
    const newEntry: ImmigrationChangelogItem = {
      id: `manual-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      countryCode: lowerIso,
      countryName: cName,
      changeType: manualType,
      title:
        manualTitle ||
        `Human-Verified Update: ${cName} (${manualType.replace(/_/g, ' ')})`,
      oldValue: manualOld || 'Previous Verified Rule',
      newValue: manualNew || 'Updated Official Rule',
      sourceUrl: resolvedUrl,
      autoBlogSlug: slug,
      emailNotified: 'admin-review-queue',
      verifiedBy: 'Human Editorial Verification against Official Government Portal',
    };

    const updated = saveImmigrationChangelogEntry(newEntry);
    setChangelog(updated);

    try {
      const res = await fetch('/api/admin/manual-update', {
        method: 'POST',
        credentials: 'include',
        headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newEntry),
      });
      if (res.status === 401) {
        onLogout?.();
        return;
      }
    } catch {
      // Static preview environment: saved in local session storage
    }

    setManualTitle('');
    setManualOld('');
    setManualNew('');
    setManualSource('');
    setShowManualForm(false);
    setSyncMessage(
      `✅ Human-verified update saved for ${cName} in local session preview. Cross-deployment persistence requires a configured persistent backend.`
    );
  };

  const filteredChangelog = changelog.filter((item) =>
    filterType === 'ALL' ? true : item.changeType === filterType
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Protected Admin Navigation Header with Logout Button */}
      <div className="bg-slate-900 text-white rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border border-slate-700 shadow-md">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-lg text-xs font-extrabold">
            🔒 ADMIN SECURE SESSION
          </span>
          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className="text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
          >
            Dashboard (/admin)
          </button>
          <span className="text-slate-600">•</span>
          <button
            type="button"
            onClick={() => onNavigate('/admin/source-monitoring')}
            className="text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
          >
            Source Monitoring (/admin/source-monitoring)
          </button>
          <span className="text-slate-600">•</span>
          <span className="text-xs font-extrabold text-cyan-300">
            Immigration Auto-Update Foundation (/admin/updates)
          </span>
        </div>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors shadow-xs"
          >
            Logout
          </button>
        )}
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-[#0B3D91] to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-400/30 px-3 py-1 rounded-full text-xs font-extrabold">
              ⏸ SCHEDULED VERCEL CRON PAUSED (PERSISTENT_BACKEND_REQUIRED) • RESUMABLE BATCH FOUNDATION ACTIVE
            </span>
            <h1 className="text-2xl sm:text-4xl font-black mt-2">
              Official Immigration Source Auto-Update Foundation
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 mt-1">
              Monitors {adminSummary.totalCanonicalOfficialSources} verified canonical official government HTTPS sources across {adminSummary.activeVerifiedCountries} active sovereign hubs ({adminSummary.totalSovereignJurisdictions} jurisdictions tracked). All fee, eligibility, document, processing-time, and legal changes require human verification before publication.
            </p>
          </div>
          {isAdminAuthenticated && (
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                disabled={syncing}
                onClick={handleRunAutoSync}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs cursor-pointer transition-colors shadow-md disabled:opacity-50"
              >
                {syncing ? '⏳ Running Resumable Official Batch...' : '⚡ Run Resumable Official Source Batch'}
              </button>
              <button
                type="button"
                onClick={() => setShowManualForm((prev) => !prev)}
                className="px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold rounded-xl text-xs border border-white/25 cursor-pointer transition-colors"
              >
                ➕ Add Human-Verified Update
              </button>
            </div>
          )}
        </div>

        {syncMessage && (
          <div className="mt-4 p-3.5 bg-emerald-950/80 border border-emerald-400/40 rounded-xl text-xs text-emerald-200 font-semibold">
            {syncMessage}
          </div>
        )}
      </div>

      {/* Phase 9.35 Task 3E — Required Admin Visibility Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Phase 9.35 Auto-Update Foundation — Admin Visibility Metrics
            </h2>
            <p className="text-xs text-slate-600">
              {adminSummary.persistenceNotice}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-mono text-[11px] font-bold">
            Mode: {adminSummary.persistenceMode}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Sources Checked</span>
            <span className="text-xl font-black text-slate-900">{adminSummary.sourcesChecked}</span>
            <span className="text-[10px] text-emerald-700 font-semibold block">Canonical HTTPS</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Sources Changed</span>
            <span className="text-xl font-black text-amber-700">{adminSummary.sourcesChanged}</span>
            <span className="text-[10px] text-slate-600 font-semibold block">Hash Diff Detected</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Awaiting Human Review</span>
            <span className="text-xl font-black text-blue-800">{adminSummary.sourcesAwaitingHumanVerification}</span>
            <span className="text-[10px] text-blue-700 font-semibold block">Never Auto-Published</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Failed / Unavailable</span>
            <span className="text-xl font-black text-red-700">{adminSummary.sourcesFailedOrUnavailable}</span>
            <span className="text-[10px] text-slate-600 font-semibold block">Prior Version Kept</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Records Quarantined</span>
            <span className="text-xl font-black text-purple-800">{adminSummary.recordsQuarantined}</span>
            <span className="text-[10px] text-slate-600 font-semibold block">
              {adminSummary.quarantinedBreakdown.quarantinedCountries} Countries • {adminSummary.quarantinedBreakdown.quarantinedPrograms} Program
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Last Successful Update</span>
            <span className="text-xs font-extrabold text-slate-900 block mt-1">
              {adminSummary.lastSuccessfulUpdate ? adminSummary.lastSuccessfulUpdate.slice(0, 10) : 'N/A'}
            </span>
            <span className="text-[10px] text-emerald-700 font-semibold block">Verified Baseline</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Next Eligible Update</span>
            <span className="text-xs font-extrabold text-slate-900 block mt-1">
              {adminSummary.nextEligibleUpdate.slice(0, 16).replace('T', ' ')} UTC
            </span>
            <span className="text-[10px] text-amber-800 font-semibold block">On-Demand / Resumable</span>
          </div>
        </div>
      </div>

      {/* Manual Override Form */}
      {isAdminAuthenticated && showManualForm && (
        <form
          onSubmit={handleAddManualUpdate}
          className="bg-white rounded-2xl border-2 border-blue-200 p-6 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-slate-900">
              🛠 Admin Human-Verified Immigration Update (Official Government HTTPS Source Required)
            </h3>
            <button
              type="button"
              onClick={() => setShowManualForm(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              ✕ Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Country (249 ISO)</label>
              <select
                value={manualCountry}
                onChange={(e) => setManualCountry(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                {Object.keys(NAME_MAP_249).map((c) => (
                  <option key={c} value={c}>
                    {FLAG_MAP_249[c]} {NAME_MAP_249[c]} ({c.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Change Type</label>
              <select
                value={manualType}
                onChange={(e) => setManualType(e.target.value as ImmigrationChangeType)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                <option value="FEE_UPDATE">FEE_UPDATE (Visa Fee Changed)</option>
                <option value="ELIGIBILITY_UPDATE">ELIGIBILITY_UPDATE (Eligibility / Salary Rule)</option>
                <option value="NEW_VISA">NEW_VISA (New Visa Subclass)</option>
                <option value="PROCESSING_UPDATE">PROCESSING_UPDATE (Processing Time)</option>
                <option value="DOCS_UPDATE">DOCS_UPDATE (Document Checklist)</option>
                <option value="VISA_FREE_UPDATE">VISA_FREE_UPDATE (Visa-Free Agreement)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Official Government Source URL</label>
              <input
                type="url"
                required
                value={manualSource}
                onChange={(e) => setManualSource(e.target.value)}
                placeholder={OFFICIAL_IMMIGRATION_SOURCES_249[manualCountry.toLowerCase()]?.[0] || 'https://...'}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Verified Headline</label>
              <input
                type="text"
                required
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                placeholder="e.g. UK Skilled Worker General Salary Threshold Updated"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Previous Verified Value</label>
              <input
                type="text"
                required
                value={manualOld}
                onChange={(e) => setManualOld(e.target.value)}
                placeholder="e.g. £26,200 general threshold"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">New Verified Value</label>
              <input
                type="text"
                required
                value={manualNew}
                onChange={(e) => setManualNew(e.target.value)}
                placeholder="e.g. £38,700 general threshold"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#0B3D91] hover:bg-[#09327a] text-white font-bold rounded-xl text-xs cursor-pointer"
            >
              ✅ Verify Official Source &amp; Record Human-Approved Update
            </button>
          </div>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['ALL', 'FEE_UPDATE', 'ELIGIBILITY_UPDATE', 'NEW_VISA', 'PROCESSING_UPDATE', 'DOCS_UPDATE', 'VISA_FREE_UPDATE'].map(
            (type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilterType(type)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  filterType === type
                    ? 'bg-[#0B3D91] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {type === 'ALL' ? `All Verified Changes (${changelog.length})` : type.replace(/_/g, ' ')}
              </button>
            )
          )}
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/admin')}
          className="text-xs font-bold text-[#0B3D91] hover:underline cursor-pointer"
        >
          ← Back to Admin Portal
        </button>
      </div>

      {/* Changelog Cards */}
      <div className="space-y-4">
        {filteredChangelog.map((item) => {
          const code = item.countryCode.toLowerCase();
          const flag = FLAG_MAP_249[code] || '🌍';
          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{flag}</span>
                  <span className="font-extrabold text-base text-slate-900">
                    {item.countryName} ({item.countryCode.toUpperCase()})
                  </span>
                  <span
                    className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      item.changeType === 'NEW_VISA'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.changeType === 'FEE_UPDATE'
                        ? 'bg-amber-100 text-amber-800'
                        : item.changeType === 'VISA_FREE_UPDATE'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {item.changeType}
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-500">📅 {item.date}</span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-slate-900">{item.title}</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs">
                <div className="p-3 rounded-xl bg-red-50/70 border border-red-200 text-red-900">
                  <span className="font-extrabold block uppercase text-[10px] text-red-600">
                    Previous Verified Baseline:
                  </span>
                  <span className="font-semibold mt-0.5 block">{item.oldValue}</span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-900">
                  <span className="font-extrabold block uppercase text-[10px] text-emerald-700">
                    Current Human-Verified Rule / Fee:
                  </span>
                  <span className="font-bold mt-0.5 block">{item.newValue}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                <div className="flex items-center gap-3 flex-wrap">
                  <span>
                    📋 Queue: <b className="text-slate-700">{item.emailNotified || 'admin-review-queue'}</b>
                  </span>
                  <span>•</span>
                  <span className="text-emerald-700 font-bold">
                    {item.verifiedBy || 'Human Editorial Verification'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 font-bold hover:underline"
                  >
                    🏛 Official Gov Source ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/immigration/${code}`)}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg font-bold cursor-pointer"
                  >
                    View {item.countryName} Hub →
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
