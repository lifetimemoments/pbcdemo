import React, { useMemo, useState } from 'react';
import { getAllAnalyticsEvents, clearAnalyticsData, type AnalyticsEvent } from '../services/analyticsService';

const MS_IN_DAY = 24 * 60 * 60 * 1000;

const formatDuration = (ms: number) => {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${seconds}s`;
};

export const AnalyticsDashboard: React.FC = () => {
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');

  const {
    meta,
    siteSummary,
    topPages,
    topItems,
    recentJourneys,
    entryPages,
    exitPages,
    dailyViews,
    topActions,
    enquirySummary,
    cmsSummary,
    cmsTopPages,
    cmsTopItems,
  } = useMemo(() => {
    const events = getAllAnalyticsEvents();
    const now = Date.now();

    const rangeDays = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    const cutoff = now - rangeDays * MS_IN_DAY;

    const siteEvents = events.filter(e => e.scope === 'site' && new Date(e.timestamp).getTime() >= cutoff);
    const pageViews = siteEvents.filter(e => e.type === 'page_view');
    const timeEvents = siteEvents.filter(e => e.type === 'time_spent');
    const itemViews = siteEvents.filter(e => e.type === 'item_view');

    // Daily/weekly/monthly snapshots (rolling windows based on now)
    const dayCutoff = now - MS_IN_DAY;
    const weekCutoff = now - 7 * MS_IN_DAY;
    const monthCutoff = now - 30 * MS_IN_DAY;

    const viewsLastDay = pageViews.filter(e => new Date(e.timestamp).getTime() >= dayCutoff).length;
    const viewsLastWeek = pageViews.filter(e => new Date(e.timestamp).getTime() >= weekCutoff).length;
    const viewsLastMonth = pageViews.filter(e => new Date(e.timestamp).getTime() >= monthCutoff).length;

    const sessionsLastMonth = new Set(
      siteEvents
        .filter(e => new Date(e.timestamp).getTime() >= monthCutoff)
        .map(e => e.sessionId)
    ).size;

    const totalTimeMs = timeEvents.reduce((sum, e) => sum + (e.durationMs ?? 0), 0);

    // Top pages
    const pageStats = new Map<string, { views: number; totalTimeMs: number }>();
    pageViews.forEach(e => {
      const key = String(e.page ?? 'unknown');
      const stat = pageStats.get(key) ?? { views: 0, totalTimeMs: 0 };
      stat.views += 1;
      pageStats.set(key, stat);
    });
    timeEvents.forEach(e => {
      const key = String(e.page ?? 'unknown');
      const stat = pageStats.get(key) ?? { views: 0, totalTimeMs: 0 };
      stat.totalTimeMs += e.durationMs ?? 0;
      pageStats.set(key, stat);
    });
    const topPages = Array.from(pageStats.entries())
      .map(([page, { views, totalTimeMs }]) => ({
        page,
        views,
        avgTimeMs: views > 0 ? totalTimeMs / views : 0,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);

    // Top items (hire items viewed on the site)
    const itemStats = new Map<number, { name?: string; views: number }>();
    itemViews.forEach(e => {
      if (typeof e.itemId !== 'number') return;
      const stat = itemStats.get(e.itemId) ?? { name: e.itemName, views: 0 };
      stat.name = stat.name || e.itemName;
      stat.views += 1;
      itemStats.set(e.itemId, stat);
    });
    const topItems = Array.from(itemStats.entries())
      .map(([id, { name, views }]) => ({ id, name: name ?? `Item #${id}`, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);

    // Engagement / click analytics (site scope, selected range)
    const clickEvents = siteEvents.filter(e => e.type === 'click');

    type ActionAgg = { count: number; sessions: Set<string> };
    const actionStats = new Map<string, ActionAgg>();

    clickEvents.forEach(e => {
      const key = `${e.action ?? 'other'}:${e.label ?? ''}`;
      const existing = actionStats.get(key) ?? { count: 0, sessions: new Set<string>() };
      existing.count += 1;
      existing.sessions.add(e.sessionId);
      actionStats.set(key, existing);
    });

    const topActions = Array.from(actionStats.entries())
      .map(([key, value]) => {
        const [action, label] = key.split(':');
        return {
          action,
          label: label || undefined,
          count: value.count,
          sessionCount: value.sessions.size,
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Recent journeys (simple flows per session)
    const journeys: { sessionId: string; events: AnalyticsEvent[]; totalTimeMs: number }[] = [];
    const eventsBySession = new Map<string, AnalyticsEvent[]>();
    siteEvents.forEach(e => {
      const list = eventsBySession.get(e.sessionId) ?? [];
      list.push(e);
      eventsBySession.set(e.sessionId, list);
    });

    eventsBySession.forEach((evts, sessionId) => {
      const sorted = [...evts].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      const totalTime = sorted
        .filter(e => e.type === 'time_spent')
        .reduce((sum, e) => sum + (e.durationMs ?? 0), 0);
      journeys.push({ sessionId, events: sorted, totalTimeMs: totalTime });
    });

    journeys.sort(
      (a, b) =>
        new Date(b.events[0]?.timestamp ?? 0).getTime() -
        new Date(a.events[0]?.timestamp ?? 0).getTime()
    );

    const recentJourneys = journeys.slice(0, 8);

    const sessionsInRange = journeys.length;
    const avgSessionDurationMs = sessionsInRange > 0 ? totalTimeMs / sessionsInRange : 0;

    // Entry / exit pages (per session)
    const entryCounts = new Map<string, number>();
    const exitCounts = new Map<string, number>();

    journeys.forEach(journey => {
      const pages = journey.events
        .filter(e => e.type === 'page_view')
        .map(e => String(e.page ?? 'unknown'));
      if (pages.length === 0) return;
      const entry = pages[0];
      const exit = pages[pages.length - 1];
      entryCounts.set(entry, (entryCounts.get(entry) ?? 0) + 1);
      exitCounts.set(exit, (exitCounts.get(exit) ?? 0) + 1);
    });

    const toTopList = (map: Map<string, number>) =>
      Array.from(map.entries())
        .map(([page, sessions]) => ({ page, sessions }))
        .sort((a, b) => b.sessions - a.sessions)
        .slice(0, 5);

    const entryPages = toTopList(entryCounts);
    const exitPages = toTopList(exitCounts);

    // Daily views (per calendar day in range)
    const dailyCountMap = new Map<string, number>();
    pageViews.forEach(e => {
      const d = new Date(e.timestamp);
      const key = d.toISOString().slice(0, 10);
      dailyCountMap.set(key, (dailyCountMap.get(key) ?? 0) + 1);
    });

    const dailyViews = Array.from(dailyCountMap.entries())
      .map(([date, views]) => ({ date, views }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);

    // Enquiry intent metrics (sessions that looked like they might enquire/convert)
    const allSiteSessionsSet = new Set(siteEvents.map(e => e.sessionId));
    const totalSiteSessions = allSiteSessionsSet.size;

    const sessionsReachingContact = new Set<string>();
    const sessionsWithPhoneClick = new Set<string>();
    const sessionsWithEmailClick = new Set<string>();

    siteEvents.forEach(e => {
      if (e.type === 'page_view' && e.page === 'contact') {
        sessionsReachingContact.add(e.sessionId);
      }
      if (e.type === 'click' && e.action === 'phone_click') {
        sessionsWithPhoneClick.add(e.sessionId);
      }
      if (e.type === 'click' && e.action === 'email_click') {
        sessionsWithEmailClick.add(e.sessionId);
      }
    });

    const sessionsWithAnyEnquiry = new Set<string>([...sessionsReachingContact, ...sessionsWithPhoneClick, ...sessionsWithEmailClick]);

    const enquirySummary = {
      totalSiteSessions,
      sessionsReachingContact: sessionsReachingContact.size,
      sessionsWithPhoneClick: sessionsWithPhoneClick.size,
      sessionsWithEmailClick: sessionsWithEmailClick.size,
      sessionsWithAnyEnquiry: sessionsWithAnyEnquiry.size,
      rateReachingContact:
        totalSiteSessions > 0 ? sessionsReachingContact.size / totalSiteSessions : 0,
      rateAnyEnquiry:
        totalSiteSessions > 0 ? sessionsWithAnyEnquiry.size / totalSiteSessions : 0,
    };

    // CMS analytics (selected range)
    const cmsEvents = events.filter(e => e.scope === 'cms' && new Date(e.timestamp).getTime() >= cutoff);
    const cmsPageViews = cmsEvents.filter(e => e.type === 'page_view');
    const cmsTimeEvents = cmsEvents.filter(e => e.type === 'time_spent');
    const cmsItemViews = cmsEvents.filter(e => e.type === 'item_view');

    const cmsSessionsInRange = new Set(cmsEvents.map(e => e.sessionId)).size;
    const cmsTotalTimeMs = cmsTimeEvents.reduce((sum, e) => sum + (e.durationMs ?? 0), 0);

    const cmsPageStats = new Map<string, { views: number; totalTimeMs: number }>();
    cmsPageViews.forEach(e => {
      const key = String(e.page ?? 'unknown');
      const stat = cmsPageStats.get(key) ?? { views: 0, totalTimeMs: 0 };
      stat.views += 1;
      cmsPageStats.set(key, stat);
    });
    cmsTimeEvents.forEach(e => {
      const key = String(e.page ?? 'unknown');
      const stat = cmsPageStats.get(key) ?? { views: 0, totalTimeMs: 0 };
      stat.totalTimeMs += e.durationMs ?? 0;
      cmsPageStats.set(key, stat);
    });

    const cmsTopPages = Array.from(cmsPageStats.entries())
      .map(([page, { views, totalTimeMs }]) => ({
        page,
        views,
        avgTimeMs: views > 0 ? totalTimeMs / views : 0,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);

    const cmsItemStats = new Map<number, { name?: string; views: number }>();
    cmsItemViews.forEach(e => {
      if (typeof e.itemId !== 'number') return;
      const stat = cmsItemStats.get(e.itemId) ?? { name: e.itemName, views: 0 };
      stat.name = stat.name || e.itemName;
      stat.views += 1;
      cmsItemStats.set(e.itemId, stat);
    });

    const cmsTopItems = Array.from(cmsItemStats.entries())
      .map(([id, { name, views }]) => ({ id, name: name ?? `Item #${id}`, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);

    const meta = {
      totalEvents: events.length,
      siteEventsCount: events.filter(e => e.scope === 'site').length,
      cmsEventsCount: events.filter(e => e.scope === 'cms').length,
    };

    return {
      meta,
      siteSummary: {
        viewsLastDay,
        viewsLastWeek,
        viewsLastMonth,
        sessionsLastMonth,
        totalTimeMs,
        sessionsInRange,
        avgSessionDurationMs,
      },
      topPages,
      topItems,
      recentJourneys,
      entryPages,
      exitPages,
      dailyViews,
      topActions,
      enquirySummary,
      cmsSummary: {
        cmsSessionsInRange,
        cmsPageViews: cmsPageViews.length,
        cmsTotalTimeMs,
        avgCmsSessionDurationMs:
          cmsSessionsInRange > 0 ? cmsTotalTimeMs / cmsSessionsInRange : 0,
      },
      cmsTopPages,
      cmsTopItems,
    };
  }, [range]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-titan font-medium text-brand-dark-blue tracking-tight leading-tight">Site Analytics</h2>
          <p className="text-sm text-slate-600 mt-1">
            High-level overview of how visitors move through your public site. Data is stored locally in this browser.
          </p>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 p-1 text-xs font-medium">
          <button
            onClick={() => setRange('7d')}
            className={`px-3 py-1 rounded-full ${range === '7d' ? 'bg-white shadow-sm text-brand-blue' : 'text-slate-600'}`}
          >
            Last 7 days
          </button>
          <button
            onClick={() => setRange('30d')}
            className={`px-3 py-1 rounded-full ${range === '30d' ? 'bg-white shadow-sm text-brand-blue' : 'text-slate-600'}`}
          >
            Last 30 days
          </button>
          <button
            onClick={() => setRange('90d')}
            className={`px-3 py-1 rounded-full ${range === '90d' ? 'bg-white shadow-sm text-brand-blue' : 'text-slate-600'}`}
          >
            Last 90 days
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
        <h3 className="text-sm font-semibold text-brand-dark-blue mb-3">CMS usage (selected range)</h3>
        {cmsSummary.cmsSessionsInRange === 0 ? (
          <p className="text-xs text-slate-500">No CMS activity recorded in this range.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 text-xs sm:text-sm">
              <div>
                <p className="uppercase tracking-[0.18em] text-slate-500 text-[11px] font-semibold">CMS sessions</p>
                <p className="mt-1 text-xl font-display font-bold text-brand-dark-blue">
                  {cmsSummary.cmsSessionsInRange}
                </p>
              </div>
              <div>
                <p className="uppercase tracking-[0.18em] text-slate-500 text-[11px] font-semibold">CMS views</p>
                <p className="mt-1 text-xl font-display font-bold text-brand-dark-blue">
                  {cmsSummary.cmsPageViews}
                </p>
              </div>
              <div>
                <p className="uppercase tracking-[0.18em] text-slate-500 text-[11px] font-semibold">Avg CMS session</p>
                <p className="mt-1 text-xl font-display font-bold text-brand-dark-blue">
                  {cmsSummary.avgCmsSessionDurationMs > 0
                    ? formatDuration(cmsSummary.avgCmsSessionDurationMs)
                    : '—'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-semibold text-brand-dark-blue mb-2">Most viewed CMS pages</h4>
                {cmsTopPages.length === 0 ? (
                  <p className="text-xs text-slate-500">No CMS page views recorded.</p>
                ) : (
                  <ul className="space-y-2 text-xs sm:text-sm">
                    {cmsTopPages.map(p => (
                      <li
                        key={p.page}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex flex-col">
                          <span className="font-medium text-brand-dark-blue">{p.page}</span>
                          <span className="text-[11px] text-slate-500">
                            Avg time: {p.avgTimeMs > 0 ? formatDuration(p.avgTimeMs) : '—'}
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-brand-dark-blue">
                          {p.views} views
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <h4 className="text-xs font-semibold text-brand-dark-blue mb-2">Most viewed CMS items</h4>
                {cmsTopItems.length === 0 ? (
                  <p className="text-xs text-slate-500">No CMS item views recorded.</p>
                ) : (
                  <ul className="space-y-2 text-xs sm:text-sm">
                    {cmsTopItems.map(item => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="font-medium text-brand-dark-blue">
                          {item.name}
                        </span>
                        <span className="text-sm font-semibold text-brand-dark-blue">
                          {item.views} views
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <h3 className="text-sm font-semibold text-brand-dark-blue mb-3">Top entry pages</h3>
          {entryPages.length === 0 ? (
            <p className="text-xs text-slate-500">No entry page data yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {entryPages.map(p => (
                <li key={p.page} className="flex items-center justify-between gap-3">
                  <span className="font-medium text-brand-dark-blue">{p.page}</span>
                  <span className="text-xs text-slate-500">{p.sessions} sessions</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <h3 className="text-sm font-semibold text-brand-dark-blue mb-3">Top exit pages</h3>
          {exitPages.length === 0 ? (
            <p className="text-xs text-slate-500">No exit page data yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {exitPages.map(p => (
                <li key={p.page} className="flex items-center justify-between gap-3">
                  <span className="font-medium text-brand-dark-blue">{p.page}</span>
                  <span className="text-xs text-slate-500">{p.sessions} sessions</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Views today</p>
          <p className="mt-2 text-3xl font-display font-bold text-brand-dark-blue">
            {siteSummary.viewsLastDay}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Views last 7 days</p>
          <p className="mt-2 text-3xl font-display font-bold text-brand-dark-blue">
            {siteSummary.viewsLastWeek}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Views last 30 days</p>
          <p className="mt-2 text-3xl font-display font-bold text-brand-dark-blue">
            {siteSummary.viewsLastMonth}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Visitors (sessions, 30d)</p>
          <p className="mt-2 text-3xl font-display font-bold text-brand-dark-blue">
            {siteSummary.sessionsLastMonth}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Avg session (selected range)</p>
          <p className="mt-2 text-3xl font-display font-bold text-brand-dark-blue">
            {siteSummary.sessionsInRange > 0 ? formatDuration(siteSummary.avgSessionDurationMs) : '—'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <h3 className="text-sm font-semibold text-brand-dark-blue mb-3">Enquiry intent (selected range)</h3>
          {enquirySummary.totalSiteSessions === 0 ? (
            <p className="text-xs text-slate-500">No site sessions in this range yet.</p>
          ) : (
            <ul className="space-y-2 text-xs sm:text-sm">
              <li className="flex items-center justify-between gap-3">
                <span>Sessions in range</span>
                <span className="font-semibold text-brand-dark-blue">{enquirySummary.totalSiteSessions}</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>Reached contact page</span>
                <span className="font-semibold text-brand-dark-blue">
                  {enquirySummary.sessionsReachingContact} (
                  {Math.round(enquirySummary.rateReachingContact * 100)}%)
                </span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>Clicked phone or email</span>
                <span className="font-semibold text-brand-dark-blue">
                  {enquirySummary.sessionsWithAnyEnquiry} (
                  {Math.round(enquirySummary.rateAnyEnquiry * 100)}%)
                </span>
              </li>
            </ul>
          )}
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <h3 className="text-sm font-semibold text-brand-dark-blue mb-3">Top engagement actions (selected range)</h3>
          {topActions.length === 0 ? (
            <p className="text-xs text-slate-500">No click events recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-xs sm:text-sm">
              {topActions.map(action => (
                <li
                  key={`${action.action}-${action.label ?? 'nolabel'}`}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-brand-dark-blue">
                      {action.action}
                      {action.label ? ` · ${action.label}` : ''}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {action.sessionCount} sessions
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-brand-dark-blue">
                    {action.count} clicks
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <h3 className="text-sm font-semibold text-brand-dark-blue mb-3">Most viewed pages</h3>
          {topPages.length === 0 ? (
            <p className="text-xs text-slate-500">No page views recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {topPages.map(p => (
                <li key={p.page} className="flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="font-medium text-brand-dark-blue">{p.page}</span>
                    <span className="text-xs text-slate-500">
                      Avg time on page: {p.avgTimeMs > 0 ? formatDuration(p.avgTimeMs) : '—'}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-brand-dark-blue">
                    {p.views} views
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
          <h3 className="text-sm font-semibold text-brand-dark-blue mb-3">Most viewed hire items</h3>
          {topItems.length === 0 ? (
            <p className="text-xs text-slate-500">No hire item views recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {topItems.map(item => (
                <li key={item.id} className="flex items-center justify-between gap-3">
                  <span className="font-medium text-brand-dark-blue">
                    {item.name}
                  </span>
                  <span className="text-sm font-semibold text-brand-dark-blue">
                    {item.views} views
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
        <h3 className="text-sm font-semibold text-brand-dark-blue mb-3">Recent user flows</h3>
        {recentJourneys.length === 0 ? (
          <p className="text-xs text-slate-500">No journeys recorded yet. As visitors browse the site, you will see their flows here.</p>
        ) : (
          <ul className="space-y-3 text-xs sm:text-sm">
            {recentJourneys.map(journey => {
              const first = journey.events[0];
              const pagesInOrder = journey.events
                .filter(e => e.type === 'page_view')
                .map(e => String(e.page ?? 'unknown'));
              const condensed: string[] = [];
              pagesInOrder.forEach(p => {
                if (condensed[condensed.length - 1] !== p) {
                  condensed.push(p);
                }
              });
              const pathLabel = condensed.join(' » ');

              return (
                <li
                  key={journey.sessionId}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2 last:border-none last:pb-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-brand-dark-blue truncate">
                      {pathLabel || 'No page views recorded'}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Session: {journey.sessionId.slice(0, 10)}…
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 flex-shrink-0">
                    <span>
                      Total time: {journey.totalTimeMs > 0 ? formatDuration(journey.totalTimeMs) : '—'}
                    </span>
                    {first && (
                      <span>
                        Started: {new Date(first.timestamp).toLocaleString()}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
        <h3 className="text-sm font-semibold text-brand-dark-blue mb-3">Daily views (selected range)</h3>
        {dailyViews.length === 0 ? (
          <p className="text-xs text-slate-500">No daily views recorded yet.</p>
        ) : (
          <ul className="space-y-1 text-xs sm:text-sm">
            {dailyViews.map(d => (
              <li key={d.date} className="flex items-center justify-between gap-3">
                <span>{new Date(d.date).toLocaleDateString()}</span>
                <span className="font-medium text-brand-dark-blue">{d.views} views</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="rounded-2xl bg-white p-4 shadow-soft border border-slate-100">
        <h3 className="text-sm font-semibold text-brand-dark-blue mb-3">Analytics data tools</h3>
        <p className="text-xs text-slate-500 mb-3">
          Events are stored only in this browser (localStorage). Use these tools to debug, export, or reset your analytics.
        </p>
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm mb-3">
          <span className="px-2 py-1 rounded-full bg-slate-100 text-slate-700">
            Total events:{' '}
            <span className="font-semibold text-brand-dark-blue">{meta.totalEvents}</span>
          </span>
          <span className="px-2 py-1 rounded-full bg-slate-100 text-slate-700">
            Site events:{' '}
            <span className="font-semibold text-brand-dark-blue">{meta.siteEventsCount}</span>
          </span>
          <span className="px-2 py-1 rounded-full bg-slate-100 text-slate-700">
            CMS events:{' '}
            <span className="font-semibold text-brand-dark-blue">{meta.cmsEventsCount}</span>
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              if (typeof window === 'undefined') return;
              try {
                const all = getAllAnalyticsEvents();
                const blob = new Blob([JSON.stringify(all, null, 2)], {
                  type: 'application/json',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'pbc-analytics-events.json';
                a.click();
                URL.revokeObjectURL(url);
              } catch {
                // ignore export errors
              }
            }}
            className="inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-medium shadow-sm hover:bg-slate-800 transition"
          >
            Download JSON
          </button>
          <button
            type="button"
            onClick={() => {
              if (typeof window === 'undefined') return;
              if (!window.confirm('Reset all locally stored analytics data for this browser?')) return;
              clearAnalyticsData();
              window.location.reload();
            }}
            className="inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-red-50 text-red-700 text-xs font-medium border border-red-100 hover:bg-red-100 transition"
          >
            Reset analytics
          </button>
        </div>
      </div>
    </div>
  );
};
