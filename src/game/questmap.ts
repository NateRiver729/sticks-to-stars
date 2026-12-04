// The quest book's shape: one trunk, the main line from the first spark to the Mars colony ship, with
// every other quest on a branch growing off the trunk step that opens it. Each quest hangs from exactly
// one parent, so the whole book is a single tree. Laid out once: the trunk runs left to right and the
// branches fan out above and below it.
import { QUEST, QUESTS } from "./questbook";
import { MAIN_MISSIONS, MAIN_TECHS } from "./mainline";
import { MISSIONS } from "../data/missions";

/** the trunk, in the order it is climbed */
export const TRUNK: string[] = (() => {
  const out: string[] = [], seen = new Set<string>();
  const req = Object.fromEntries(MISSIONS.map((m) => [m.id, m.requires]));
  for (const m of MAIN_MISSIONS) {
    for (const t of MAIN_TECHS) {
      if (seen.has(t)) continue;
      // the techs this mission needs come before it; MAIN_TECHS is already in climbing order
      if (MAIN_TECHS.indexOf(t) <= MAIN_TECHS.indexOf(req[m])) { seen.add(t); out.push(`tech:${t}`); }
    }
    out.push(`mission:${m}:1`);
  }
  return out.filter((id) => QUEST[id]);
})();
const TRUNK_AT = new Map(TRUNK.map((id, i) => [id, i]));
export const onTrunk = (id: string) => TRUNK_AT.has(id);

/** each quest's one parent in the tree (trunk steps hang from the step before) */
export const PARENT: Record<string, string> = {};
/** how far along the trunk a quest's branch starts */
const anchorMemo: Record<string, number> = {};
function anchor(id: string): number {
  if (anchorMemo[id] != null) return anchorMemo[id];
  if (TRUNK_AT.has(id)) return (anchorMemo[id] = TRUNK_AT.get(id)!);
  anchorMemo[id] = 0; // guards a loop, which the tests rule out
  const p = parentOf(id);
  return (anchorMemo[id] = p ? anchor(p) : 0);
}
function parentOf(id: string): string | undefined {
  if (PARENT[id] !== undefined) return PARENT[id] || undefined;
  const q = QUEST[id];
  // the latest point on the trunk wins (you can't start this before then); on a tie, stay on your own ladder
  let best: string | undefined, bestScore = -1;
  for (const r of q.req) {
    if (!QUEST[r]) continue;
    const score = anchor(r) * 4 + (QUEST[r].group === q.group ? 2 : 0) + (onTrunk(r) ? 0 : 1);
    if (score > bestScore) { best = r; bestScore = score; }
  }
  PARENT[id] = best ?? TRUNK[0];
  return PARENT[id];
}
TRUNK.forEach((id, i) => { PARENT[id] = i ? TRUNK[i - 1] : ""; });
for (const q of QUESTS) if (!TRUNK_AT.has(q.id)) parentOf(q.id);

/** the quests hanging from each quest (trunk steps not included) */
export const KIDS: Record<string, string[]> = {};
for (const q of QUESTS) { const p = PARENT[q.id]; if (p && !TRUNK_AT.has(q.id)) (KIDS[p] ??= []).push(q.id); }
// keep a heading's quests together and ladders in order
for (const k of Object.values(KIDS)) k.sort((a, b) => QUEST[a].group.localeCompare(QUEST[b].group) || QUEST[a].goal - QUEST[b].goal || a.localeCompare(b));

export const NODE_W = 184, NODE_H = 46, GAP_X = 18, LEVEL_H = 74, TRUNK_GAP = 60;
export interface Placed { id: string; x: number; y: number; depth: number; up: boolean }

/** Lay out the whole book. x, y are card centres; the trunk sits on y = 0. */
export function layoutQuestMap() {
  const pos: Record<string, Placed> = {};
  const slot = NODE_W + GAP_X;
  // width of a subtree in slots: a tidy tree where leaves sit side by side
  const width: Record<string, number> = {};
  const w = (id: string): number => width[id] ?? (width[id] = Math.max(1, (KIDS[id] ?? []).reduce((s, k) => s + w(k), 0)));
  const place = (id: string, left: number, depth: number, up: boolean) => {
    const kids = KIDS[id] ?? [];
    let x = left;
    for (const k of kids) { place(k, x, depth + 1, up); x += w(k) * slot; }
    const cx = kids.length ? (pos[kids[0]].x + pos[kids[kids.length - 1]].x) / 2 : left + slot / 2;
    pos[id] = { id, x: cx, y: (up ? -1 : 1) * depth * LEVEL_H, depth, up };
  };
  let cursor = 0;
  for (const t of TRUNK) {
    // split this step's branches above and below, keeping the two sides about as wide
    const kids = [...(KIDS[t] ?? [])].sort((a, b) => w(b) - w(a));
    const upK: string[] = [], downK: string[] = [];
    let wu = 0, wd = 0;
    for (const k of kids) { if (wu <= wd) { upK.push(k); wu += w(k); } else { downK.push(k); wd += w(k); } }
    // back in reading order within each side
    const ord = (a: string, b: string) => (KIDS[t]!.indexOf(a) - KIDS[t]!.indexOf(b));
    upK.sort(ord); downK.sort(ord);
    const span = Math.max(1, wu, wd) * slot;
    const lay = (list: string[], up: boolean, total: number) => {
      let x = cursor + (span - total * slot) / 2;
      for (const k of list) { place(k, x, 1, up); x += w(k) * slot; }
    };
    lay(upK, true, wu); lay(downK, false, wd);
    pos[t] = { id: t, x: cursor + span / 2, y: 0, depth: 0, up: false };
    cursor += span + TRUNK_GAP;
  }
  const xs = Object.values(pos).map((p) => p.x), ys = Object.values(pos).map((p) => p.y);
  return { pos, minX: Math.min(...xs) - NODE_W, maxX: Math.max(...xs) + NODE_W, minY: Math.min(...ys) - NODE_H * 2, maxY: Math.max(...ys) + NODE_H * 2 };
}
