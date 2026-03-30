type Team = any;
type League = { id: number; name: string };

let cachedTeams: Team[] | null = null;

async function fetchTeamsRaw(): Promise<Team[]> {
  if (cachedTeams) return cachedTeams;
  const res = await fetch('/api/proxy/api/v1/teams');
  if (!res.ok) throw new Error('Failed to fetch teams');
  const data = await res.json();
  // API may return { teams: [...] } or an array — handle both
  const teams = (data && data.teams) ? data.teams : (Array.isArray(data) ? data : data?.teams ?? []);
  cachedTeams = teams;
  return teams;
}

export async function getLeagues(): Promise<League[]> {
  const teams = await fetchTeamsRaw();
  const map = new Map<number, string>();
  teams.forEach((t) => {
    const league = t?.league ?? t?.team?.league;
    if (league && league.id) map.set(Number(league.id), league.name ?? String(league.id));
  });
  return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
}

export async function getTeamsForLeague(leagueId: number): Promise<Team[]> {
  const teams = await fetchTeamsRaw();
  return teams.filter((t) => {
    const league = t?.league ?? t?.team?.league;
    const id = league?.id ?? league?.leagueId ?? league?.id;
    return Number(id) === Number(leagueId);
  });
}

export async function getRosterForTeam(teamId: number): Promise<any[]> {
  const res = await fetch(`/api/proxy/api/v1/teams/${teamId}/roster`);
  if (!res.ok) throw new Error('Failed to fetch roster');
  const data = await res.json();
  // typical shape: { roster: [...] } or { roster: { roster: [...] } }
  const roster = data?.roster ?? data?.roster ?? data?.roster ?? data?.roster ?? data;
  // try common property names
  if (Array.isArray(roster)) return roster;
  if (Array.isArray(data?.roster)) return data.roster;
  if (Array.isArray(data?.roster?.roster)) return data.roster.roster;
  return [];
}
