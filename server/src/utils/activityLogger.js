import { ActivityLog } from '../models/ActivityLog.js';

export async function logActivity({ user, action, entityType, entityId = '', summary }) {
  try {
    await ActivityLog.create({
      actorId: user?._id,
      actorName: user?.name || 'System',
      actorRole: user?.role || 'system',
      action,
      entityType,
      entityId: String(entityId || ''),
      summary,
    });
  } catch (err) {
    console.warn('[activityLog] failed to write log:', err.message);
  }
}
