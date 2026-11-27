// Anonymous voter identity + which questions this browser has voted on. localStorage can throw (private mode), so fall back to memory.
const ID_KEY = 'vaultq:voter';
const VOTES_KEY = 'vaultq:votes';
let memId: string | null = null;

export function getVoterId(): string {
    try {
        let id = localStorage.getItem(ID_KEY);
        if (!id) { id = crypto.randomUUID(); localStorage.setItem(ID_KEY, id); }
        return id;
    } catch {
        return (memId ??= crypto.randomUUID());
    }
}

export function loadVoted(): Set<string> {
    try { return new Set(JSON.parse(localStorage.getItem(VOTES_KEY) || '[]')); } catch { return new Set(); }
}

export function saveVoted(ids: Set<string>): void {
    try { localStorage.setItem(VOTES_KEY, JSON.stringify(Array.from(ids))); } catch { /* ignore */ }
}
