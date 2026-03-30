import React, { useEffect, useState, useRef } from 'react';
import { getLeagues } from '../lib/mlb';

type Props = {
  value?: number | null;
  onChange: (leagueId: number | null) => void;
};

export default function LeagueSelect({ value = null, onChange }: Props) {
  const [leagues, setLeagues] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getLeagues()
      .then((l) => {
        if (!mounted) return;
        setLeagues(l);
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const selectedLeague = leagues.find(l => l.id === value);
    if (selectedLeague) {
      setSearchQuery(selectedLeague.name);
    } else {
      setSearchQuery('');
    }
  }, [value, leagues]);

  const filteredLeagues = leagues.filter(l =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setShowDropdown(true);
  };

  const handleInputFocus = () => {
    setShowDropdown(true);
  };

  const handleInputBlur = () => {
    // Delay hiding to allow clicking options
    setTimeout(() => setShowDropdown(false), 150);
  };

  const handleOptionClick = (league: { id: number; name: string }) => {
    onChange(league.id);
    setSearchQuery(league.name);
    setShowDropdown(false);
    inputRef.current?.blur();
  };

  const handleClear = () => {
    onChange(null);
    setSearchQuery('');
    setShowDropdown(false);
  };

  return (
    <div className="mb-3">
      <label className="form-label">League</label>
      <div className="position-relative">
        {loading ? (
          <span>Loading leagues...</span>
        ) : error ? (
          <span className="text-danger">{error}</span>
        ) : (
          <>
            <input
              ref={inputRef}
              type="text"
              className="form-control"
              placeholder="Search and select a league"
              value={searchQuery}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
            />
            {value && (
              <button
                type="button"
                className="btn btn-outline-secondary position-absolute end-0 top-0"
                style={{ height: '100%', border: 'none', background: 'transparent' }}
                onClick={handleClear}
                title="Clear selection"
              >
                ×
              </button>
            )}
            {showDropdown && filteredLeagues.length > 0 && (
              <div
                ref={dropdownRef}
                className="position-absolute w-100 bg-white border rounded shadow-sm"
                style={{ zIndex: 1000, maxHeight: '200px', overflowY: 'auto' }}
              >
                {filteredLeagues.map((l) => (
                  <div
                    key={l.id}
                    className="px-3 py-2 cursor-pointer"
                    style={{ cursor: 'pointer' }}
                    onMouseDown={() => handleOptionClick(l)}
                    onMouseEnter={(e) => e.currentTarget.classList.add('bg-light')}
                    onMouseLeave={(e) => e.currentTarget.classList.remove('bg-light')}
                  >
                    {l.name}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
