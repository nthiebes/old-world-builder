const getTime = (date) => (date ? new Date(date).getTime() || 0 : 0);

/**
 * Decides what a sync has to do. `lastSynced` is the timestamp both sides had
 * after the previous sync, so a side has changed if its own timestamp differs.
 * Local and remote timestamps come from different devices and must not be
 * compared by age, their clocks can be off.
 *
 * @param {object} params
 * @param {string} [params.lastChanged] Last local change
 * @param {string} [params.lastSynced] Timestamp of the last sync
 * @param {string} params.remoteLastChanged Content of the remote sync file
 * @param {boolean} [params.hasLocalLists]
 * @returns {"none" | "upload" | "download" | "conflict"}
 */
export const getSyncAction = ({
  lastChanged,
  lastSynced,
  remoteLastChanged,
  hasLocalLists,
}) => {
  const local = getTime(lastChanged);
  const synced = getTime(lastSynced);
  const remote = getTime(remoteLastChanged);

  if (local && local === remote) {
    return "none";
  }

  // Lists that were never synced would be lost by a download
  const hasLocalChanges = local !== synced || (!synced && hasLocalLists);
  const hasRemoteChanges = remote !== synced;

  if (hasLocalChanges && hasRemoteChanges) {
    return "conflict";
  }
  if (hasLocalChanges) {
    return "upload";
  }
  return hasRemoteChanges ? "download" : "none";
};
