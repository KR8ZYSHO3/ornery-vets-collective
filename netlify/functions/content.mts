import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";
import { timingSafeEqual } from "node:crypto";
import defaultEvents from "./defaults/events.json";
import defaultSite from "./defaults/site.json";

type EventsDoc = { events: EventItem[] };
type EventItem = {
  title: string;
  when?: string;
  startDate?: string;
  endDate?: string;
  recurring?: boolean;
  location?: string;
  mapsUrl?: string;
  description?: string;
};
type SiteDoc = {
  facebookUrl?: string;
  missionParagraphs?: string[];
  volunteerIntro?: string;
  volunteerContact?: string;
  donateIntro?: string;
  donateUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  addressLine1?: string;
  addressLine2?: string;
  mapsUrl?: string;
  addressNote?: string;
};

const STORE_NAME = "ovc-content";

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function getPassword() {
  return (Netlify.env.get("ADMIN_PASSWORD") || "").trim();
}

function passwordsMatch(provided: string | null | undefined) {
  const expected = getPassword();
  if (!expected || provided == null) return false;
  const a = Buffer.from(String(provided));
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function store() {
  return getStore({ name: STORE_NAME, consistency: "strong" });
}

async function readContent(): Promise<{ events: EventsDoc; site: SiteDoc }> {
  const s = store();
  const [events, site] = await Promise.all([
    s.get("events", { type: "json" }) as Promise<EventsDoc | null>,
    s.get("site", { type: "json" }) as Promise<SiteDoc | null>,
  ]);

  const eventsDoc: EventsDoc =
    events && Array.isArray(events.events)
      ? events
      : (defaultEvents as EventsDoc);
  const siteDoc: SiteDoc = site && typeof site === "object" ? site : (defaultSite as SiteDoc);

  if (!events || !site) {
    await Promise.all([
      s.setJSON("events", eventsDoc),
      s.setJSON("site", {
        ...(defaultSite as SiteDoc),
        ...(siteDoc || {}),
      }),
    ]);
  }

  return { events: eventsDoc, site: siteDoc };
}

function cleanEvent(raw: Partial<EventItem>): EventItem | null {
  const title = String(raw.title || "").trim();
  if (!title) return null;
  return {
    title,
    when: String(raw.when || "").trim(),
    startDate: String(raw.startDate || "").trim(),
    endDate: String(raw.endDate || "").trim(),
    recurring: Boolean(raw.recurring),
    location: String(raw.location || "").trim(),
    mapsUrl: String(raw.mapsUrl || "").trim(),
    description: String(raw.description || "").trim(),
  };
}

function cleanSite(raw: Partial<SiteDoc>, previous: SiteDoc): SiteDoc {
  return {
    facebookUrl: String(raw.facebookUrl ?? previous.facebookUrl ?? "").trim(),
    missionParagraphs: Array.isArray(previous.missionParagraphs)
      ? previous.missionParagraphs
      : (defaultSite as SiteDoc).missionParagraphs || [],
    volunteerIntro: String(raw.volunteerIntro ?? previous.volunteerIntro ?? "").trim(),
    volunteerContact: String(raw.volunteerContact ?? previous.volunteerContact ?? "").trim(),
    donateIntro: String(raw.donateIntro ?? previous.donateIntro ?? "").trim(),
    donateUrl: String(raw.donateUrl ?? previous.donateUrl ?? "").trim(),
    contactEmail: String(raw.contactEmail ?? previous.contactEmail ?? "").trim(),
    contactPhone: String(raw.contactPhone ?? previous.contactPhone ?? "").trim(),
    addressLine1: String(raw.addressLine1 ?? previous.addressLine1 ?? "").trim(),
    addressLine2: String(raw.addressLine2 ?? previous.addressLine2 ?? "").trim(),
    mapsUrl: String(raw.mapsUrl ?? previous.mapsUrl ?? "").trim(),
    addressNote: String(raw.addressNote ?? previous.addressNote ?? "").trim(),
  };
}

export default async (req: Request, _context: Context) => {
  if (req.method === "GET") {
    const content = await readContent();
    return json(content);
  }

  if (!getPassword()) {
    return json(
      {
        error:
          "Admin password is not configured yet. Set ADMIN_PASSWORD in Netlify environment variables.",
      },
      503
    );
  }

  if (req.method === "POST") {
    let body: { action?: string; password?: string } = {};
    try {
      body = await req.json();
    } catch {
      return json({ error: "Invalid request." }, 400);
    }
    if (body.action === "login") {
      if (!passwordsMatch(body.password)) {
        return json({ error: "Wrong password. Try again." }, 401);
      }
      return json({ ok: true });
    }
    return json({ error: "Unknown action." }, 400);
  }

  if (req.method === "PUT") {
    const headerPassword = req.headers.get("x-admin-password");
    if (!passwordsMatch(headerPassword)) {
      return json({ error: "Wrong password. Sign in again." }, 401);
    }

    let body: { events?: Partial<EventItem>[]; site?: Partial<SiteDoc> } = {};
    try {
      body = await req.json();
    } catch {
      return json({ error: "Invalid save data." }, 400);
    }

    const current = await readContent();
    const cleanedEvents = Array.isArray(body.events)
      ? body.events.map(cleanEvent).filter((e): e is EventItem => Boolean(e))
      : current.events.events;

    const nextEvents: EventsDoc = { events: cleanedEvents };
    const nextSite = cleanSite(body.site || {}, current.site);

    const s = store();
    await Promise.all([s.setJSON("events", nextEvents), s.setJSON("site", nextSite)]);

    return json({ ok: true, events: nextEvents, site: nextSite });
  }

  return json({ error: "Method not allowed." }, 405);
};

export const config: Config = {
  path: "/api/content",
  method: ["GET", "POST", "PUT"],
};
