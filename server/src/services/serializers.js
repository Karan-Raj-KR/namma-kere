function publicUser(user) {
  if (!user) return null;
  if (!user.name) return { id: String(user) };
  return {
    id: String(user._id || user.id || user),
    name: user.name,
    role: user.role || 'citizen',
  };
}

function serializeReport(report, viewerId, options = {}) {
  const { includePhoto = false } = options;
  const upvoteIds = (report.upvotes || []).map((id) => String(id._id || id));
  const lake = report.lake && report.lake._id
    ? { id: String(report.lake._id), name: report.lake.name, slug: report.lake.slug }
    : { id: String(report.lake) };

  return {
    id: String(report._id),
    title: report.title,
    description: report.description,
    category: report.category,
    severity: report.severity,
    status: report.status,
    landmark: report.landmark || '',
    hasPhoto: Boolean(report.photo),
    ...(includePhoto ? { photo: report.photo || null } : {}),
    lake,
    reporter: publicUser(report.reporter),
    assignedTo: publicUser(report.assignedTo),
    upvotes: upvoteIds.length,
    hasUpvoted: viewerId ? upvoteIds.includes(String(viewerId)) : false,
    updates: (report.updates || []).map((update) => ({
      status: update.status,
      note: update.note,
      at: update.at,
      by: publicUser(update.by),
    })),
    ageDays: Math.max(
      0,
      Math.floor((Date.now() - new Date(report.createdAt).getTime()) / 86400000)
    ),
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
  };
}

function serializeEvent(event, viewerId, options = {}) {
  const { includeAttendees = false } = options;
  const attendeeIds = (event.attendees || []).map((id) => String(id._id || id));
  const lake = event.lake && event.lake._id
    ? { id: String(event.lake._id), name: event.lake.name, slug: event.lake.slug }
    : { id: String(event.lake) };

  return {
    id: String(event._id),
    title: event.title,
    description: event.description,
    startsAt: event.startsAt,
    meetingPoint: event.meetingPoint,
    capacity: event.capacity,
    attending: attendeeIds.length,
    spotsLeft: Math.max(0, event.capacity - attendeeIds.length),
    isAttending: viewerId ? attendeeIds.includes(String(viewerId)) : false,
    isPast: new Date(event.startsAt).getTime() < Date.now(),
    status: event.status,
    lake,
    createdBy: publicUser(event.createdBy),
    ...(includeAttendees
      ? {
          attendees: (event.attendees || [])
            .filter((attendee) => attendee && attendee.name)
            .map(publicUser),
        }
      : {}),
    createdAt: event.createdAt,
  };
}

function serializeLake(lake, health) {
  const safeHealth = health || {
    score: 100,
    status: 'healthy',
    open: 0,
    resolved: 0,
    total: 0,
  };

  return {
    id: String(lake._id),
    name: lake.name,
    slug: lake.slug,
    area: lake.area,
    ward: lake.ward || '',
    description: lake.description,
    coords: lake.coords || {},
    official: publicUser(lake.official),
    health: {
      score: safeHealth.score,
      status: safeHealth.status,
      open: safeHealth.open,
      resolved: safeHealth.resolved || 0,
      total: safeHealth.total || 0,
      lastReportAt: safeHealth.lastReportAt || null,
    },
  };
}

module.exports = { publicUser, serializeReport, serializeEvent, serializeLake };
