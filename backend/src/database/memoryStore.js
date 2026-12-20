// In-memory store used ONLY for local development and tests. Deployed Lambda always uses DynamoDB.
export function createMemoryStore() {
  const locations = new Map();
  const obs = new Map(); // locId -> Map(time -> item)
  const snaps = new Map(); // locId -> array
  return {
    kind: 'memory',
    async listLocations() { return [...locations.values()]; },
    async putLocation(l) { locations.set(l.id, l); },
    async putObservations(id, items) {
      const m = obs.get(id) || new Map();
      items.forEach((i) => m.set(i.time, i));
      obs.set(id, m);
    },
    async latestObservation(id) {
      const m = obs.get(id);
      if (!m?.size) return null;
      return [...m.values()].sort((a, b) => b.time.localeCompare(a.time))[0];
    },
    async getHistory(id, sinceIso) {
      return [...(obs.get(id)?.values() || [])].filter((i) => i.time >= sinceIso).sort((a, b) => a.time.localeCompare(b.time));
    },
    async putSnapshot(id, s) { snaps.set(id, [...(snaps.get(id) || []), s]); },
    async getSnapshots(id, limit = 100) { return (snaps.get(id) || []).slice(-limit); },
    async ping() { return { ok: true, store: 'memory' }; }
  };
}
