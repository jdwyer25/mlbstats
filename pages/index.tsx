import { useState, useEffect } from 'react';
import Link from 'next/link';
import LeagueSelect from '../components/LeagueSelect';
import TeamSelect from '../components/TeamSelect';
import { getRosterForTeam } from '../lib/mlb';

export default function HomePage() {
  const [leagueId, setLeagueId] = useState<number | null>(null);
  const [teamId, setTeamId] = useState<number | null>(null);
  const [roster, setRoster] = useState<any[]>([]);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState<string | null>(null);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const getSortedRoster = () => {
    if (!sortColumn) return roster;

    const sorted = [...roster].sort((a, b) => {
      let aVal, bVal;

      if (sortColumn === 'jerseyNumber') {
        aVal = a.jerseyNumber ?? 0;
        bVal = b.jerseyNumber ?? 0;
      } else if (sortColumn === 'name') {
        aVal = (a.person?.fullName ?? 'Unknown').toLowerCase();
        bVal = (b.person?.fullName ?? 'Unknown').toLowerCase();
      } else if (sortColumn === 'position') {
        aVal = (a.position?.name ?? 'Unknown').toLowerCase();
        bVal = (b.position?.name ?? 'Unknown').toLowerCase();
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  };

  const getSortIndicator = (column: string) => {
    if (sortColumn !== column) return ' ↕';
    return sortDirection === 'asc' ? ' ↑' : ' ↓';
  };

  useEffect(() => {
    if (!teamId) {
      setRoster([]);
      return;
    }
    setRosterLoading(true);
    setRosterError(null);
    getRosterForTeam(teamId)
      .then((r) => setRoster(r))
      .catch((e) => setRosterError(String(e)))
      .finally(() => setRosterLoading(false));
  }, [teamId]);

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8">
          <h1 className="mb-4 text-center">MLB Stats</h1>

          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">League</h5>
              <LeagueSelect value={leagueId} onChange={(id) => {
                setLeagueId(id);
                setTeamId(null); // clear team on league change
              }} />
            </div>
          </div>

          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">Team</h5>
              <TeamSelect leagueId={leagueId} value={teamId} onChange={setTeamId} />
            </div>
          </div>

          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">Selection</h5>
              <p className="mb-1">League ID: <strong>{leagueId ?? 'none'}</strong></p>
              <p className="mb-0">Team ID: <strong>{teamId ?? 'none'}</strong></p>
            </div>
          </div>

          {teamId && (
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Roster</h5>
                {rosterLoading ? (
                  <span>Loading roster...</span>
                ) : rosterError ? (
                  <span className="text-danger">{rosterError}</span>
                ) : roster.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th style={{ cursor: 'pointer' }} onClick={() => handleSort('jerseyNumber')}>
                            Number{getSortIndicator('jerseyNumber')}
                          </th>
                          <th style={{ cursor: 'pointer' }} onClick={() => handleSort('name')}>
                            Name{getSortIndicator('name')}
                          </th>
                          <th style={{ cursor: 'pointer' }} onClick={() => handleSort('position')}>
                            Position{getSortIndicator('position')}
                          </th>
                          <th>Link</th>
                        </tr>
                      </thead>
                      <tbody>
                        {getSortedRoster().map((player, index) => (
                          <tr key={player.person?.id ?? index}>
                            <td>{player.jerseyNumber ?? 'N/A'}</td>
                            <td>{player.person?.fullName ?? 'Unknown'}</td>
                            <td>{player.position?.name ?? 'Unknown'}</td>
                            <td>
                              <Link href={`/player/${player.person?.id}`} className="btn btn-sm btn-primary">
                                View
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <span>No roster data available.</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
