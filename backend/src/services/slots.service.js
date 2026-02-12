const Availability = require("../models/Availability");
const Appointment = require("../models/Appointment");
const { parseHHMM, addMinutes } = require("../utils/time");

/**
 * Compute available slots for a consultant on a given dateKey (YYYY-MM-DD).
 * Slots are generated from weekly rules, then subtract breaks/exceptions and booked appointments.
 */
async function getAvailableSlots({ consultantId, dateKey }) {
  const availability = await Availability.findOne({ consultantId }).lean();
  if (!availability || availability.weekly.length === 0) return [];

  // Build date start/end in local server time (MVP). Production: use consultant timezone conversion.
  const dayStart = new Date(`${dateKey}T00:00:00.000`);
  const dayEnd = new Date(`${dateKey}T23:59:59.999`);
  const dow = dayStart.getDay();

  const rule = availability.weekly.find((r) => r.dayOfWeek === dow);
  if (!rule) return [];

  const { h: sh, m: sm } = parseHHMM(rule.startTime);
  const { h: eh, m: em } = parseHHMM(rule.endTime);

  const windowStart = new Date(dayStart);
  windowStart.setHours(sh, sm, 0, 0);

  const windowEnd = new Date(dayStart);
  windowEnd.setHours(eh, em, 0, 0);

  const slotMinutes = rule.slotMinutes || 30;

  // Build break windows
  const breaks = (rule.breaks || []).map((b) => {
    const { h: bh, m: bm } = parseHHMM(b.startTime);
    const { h: ch, m: cm } = parseHHMM(b.endTime);
    const bs = new Date(dayStart);
    bs.setHours(bh, bm, 0, 0);
    const be = new Date(dayStart);
    be.setHours(ch, cm, 0, 0);
    return { startAt: bs, endAt: be };
  });

  // Exceptions (blocks)
  const ex = (availability.exceptions || []).find((e) => e.date === dateKey);
  const blocks = (ex?.blocks || []).map((b) => ({ startAt: new Date(b.startAt), endAt: new Date(b.endAt) }));

  const taken = await Appointment.find({
    consultantId,
    status: "booked",
    startAt: { $gte: dayStart, $lte: dayEnd }
  })
    .select("startAt endAt")
    .lean();

  const takenSet = new Set(taken.map((a) => new Date(a.startAt).toISOString()));

  // Generate slots
  const slots = [];
  for (let t = new Date(windowStart); t < windowEnd; t = addMinutes(t, slotMinutes)) {
    const endAt = addMinutes(t, slotMinutes);

    // Slot must fully fit
    if (endAt > windowEnd) break;

    // Exclude past slots
    if (t.getTime() < Date.now()) continue;

    // Exclude breaks
    const inBreak = breaks.some((br) => t < br.endAt && endAt > br.startAt);
    if (inBreak) continue;

    // Exclude exception blocks
    const blocked = blocks.some((bl) => t < bl.endAt && endAt > bl.startAt);
    if (blocked) continue;

    // Exclude taken
    if (takenSet.has(t.toISOString())) continue;

    slots.push({
      startAt: t.toISOString(),
      endAt: endAt.toISOString()
    });
  }

  return slots;
}

module.exports = { getAvailableSlots };
