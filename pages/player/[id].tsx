import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Link from 'next/link';

// Convert camelCase to Title Case
function formatFieldName(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1') // Insert space before capital letters
    .replace(/^./, str => str.toUpperCase()) // Capitalize first letter
    .trim();
}

export default function PlayerDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [playerData, setPlayerData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    
    setLoading(true);
    setError(null);
    
    fetch(`/api/proxy/api/v1/people/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch player data: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        // API returns { people: [...] } or direct player object
        const player = data.people ? data.people[0] : data;
        if (!player) throw new Error('No player data found');
        setPlayerData(player);
      })
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="container py-5">
        <span>Loading player details...</span>
      </main>
    );
  }

  if (error) {
    return (
      <main className="container py-5">
        <div className="alert alert-danger">{error}</div>
        <Link href="/" className="btn btn-secondary">
          Back to Roster
        </Link>
      </main>
    );
  }

  if (!playerData) {
    return (
      <main className="container py-5">
        <div className="alert alert-warning">No player data found</div>
        <Link href="/" className="btn btn-secondary">
          Back to Roster
        </Link>
      </main>
    );
  }

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-10">
          <Link href="/" className="btn btn-secondary mb-3">
            ← Back to Roster
          </Link>

          <div className="card">
            <div className="card-body">
              <h2 className="card-title mb-4">
                {playerData.fullName || 'Player Details'}
              </h2>

              <div className="row">
                {Object.entries(playerData)
                  .filter(([key]) => ![
                    'useName', 'useLastName', 'boxscoreName', 'active',
                    'nameFirstLast', 'nameSlug', 'firstLastName', 'lastFirstName',
                    'lastInitName', 'initLastName', 'fullFMLName', 'fullFMName', 'fullLFMName',
                    'strikeZoneTop', 'strikeZoneBottom'
                  ].includes(key))
                  .map(([key, value], index) => (
                    <div key={key} className="col-12 col-md-6 mb-4">
                      <div className="card h-100">
                        <div className="card-body">
                          <h6 className="card-subtitle mb-2 text-muted">{formatFieldName(key)}</h6>
                          <div>
                            {['batSide', 'pitchHand'].includes(key) && typeof value === 'object' && value?.description ? (
                              <span className="card-text">{value.description}</span>
                            ) : key === 'primaryPosition' && typeof value === 'object' && value?.name ? (
                              <span className="card-text">{value.name}</span>
                            ) : typeof value === 'object' ? (
                              <pre style={{ margin: 0, fontSize: '0.85rem' }}>
                                {JSON.stringify(value, null, 2)}
                              </pre>
                            ) : (
                              <span className="card-text">{String(value)}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="mt-4">
                <h5>Raw JSON</h5>
                <pre className="bg-light p-3 rounded">
                  {JSON.stringify(playerData, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
