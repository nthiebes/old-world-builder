export const getSyncDecision = ({ settings, remoteRevision }) => {
  const localChanged =
    Boolean(settings.lastChanged) &&
    settings.lastChanged !== settings.lastSynced;
  const lastKnownRemote = settings.syncRevision ?? settings.lastSynced;
  const remoteChanged = lastKnownRemote !== remoteRevision;

  if (localChanged && remoteChanged) {
    return "conflict";
  }
  if (localChanged) {
    return "upload";
  }
  if (remoteChanged) {
    return "download";
  }
  return "in-sync";
};
