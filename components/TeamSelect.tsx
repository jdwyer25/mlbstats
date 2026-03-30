import React, { useEffect, useState } from 'react';
import { getTeamsForLeague } from '../lib/mlb';

type Props = {
  leagueId: number | null;
  value?: number | null;
  onChange: (teamId: number | null) => void;
};

export default function TeamSelect({ leagueId, value = null, onChange }: Props) {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    if (!leagueId) {
      setTeams([]);
      return;
    }
    setLoading(true);
    getTeamsForLeague(leagueId)
      .then((t) => {
        if (!mounted) return;
        setTeams(t);
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, [leagueId]);

  return (
    <div className="mb-3">
      <label className="form-label">Team</label>
      <div>
        {loading ? (
          <span>Loading teams...</span>
        ) : error ? (
          <span className="text-danger">{error}</span>
        ) : (
          <select
            className="form-select"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Select a team</option>
            {teams.map((t) => (
              <option key={t.id ?? t.team?.id} value={t.id ?? t.team?.id}>
                {t.name ?? t.team?.name}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
