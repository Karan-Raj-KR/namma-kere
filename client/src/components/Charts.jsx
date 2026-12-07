export function CategoryBars({ data = [] }) {
  const max = Math.max(1, ...data.map((item) => item.count));
  const labels = {
    sewage: 'Sewage',
    froth: 'Froth',
    garbage: 'Garbage',
    encroachment: 'Encroachment',
    fishkill: 'Fish kill',
    other: 'Other',
  };

  return (
    <div className="category-bars">
      {data.map((item) => (
        <div className="category-bars__row" key={item._id}>
          <span className="category-bars__label">{labels[item._id] || item._id}</span>
          <span className="category-bars__track">
            <span
              className={`category-bars__fill category-bars__fill--${item._id}`}
              style={{ width: `${Math.max(4, (item.count / max) * 100)}%` }}
            />
          </span>
          <strong>{item.count}</strong>
        </div>
      ))}
    </div>
  );
}

export function TrendChart({ data = [] }) {
  const max = Math.max(1, ...data.map((item) => item.count));

  return (
    <div className="trend-chart">
      <div className="trend-chart__bars">
        {data.map((item, index) => (
          <div className="trend-chart__col" key={item.date}>
            <span
              className="trend-chart__bar"
              style={{ height: `${Math.max(4, (item.count / max) * 100)}%` }}
              title={`${item.date}: ${item.count} reports`}
            />
            {index % 3 === 0 || index === data.length - 1 ? (
              <small>{new Date(`${item.date}T12:00:00`).getDate()}</small>
            ) : (
              <small aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <p className="trend-chart__caption">Reports filed over the last 14 days</p>
    </div>
  );
}

export function StatusDonut({ data = [], total = 0 }) {
  const colors = {
    open: '#e3a536',
    verified: '#2f7d8a',
    in_progress: '#5d7fb5',
    resolved: '#4f7f3a',
    rejected: '#9a9a94',
  };
  const labels = {
    open: 'Open',
    verified: 'Verified',
    in_progress: 'In progress',
    resolved: 'Resolved',
    rejected: 'Rejected',
  };

  let cursor = 0;
  const segments = data.map((item) => {
    const start = cursor;
    const share = total ? (item.count / total) * 100 : 0;
    cursor += share;
    return `${colors[item._id]} ${start}% ${cursor}%`;
  });

  return (
    <div className="status-donut">
      <div
        className="status-donut__ring"
        style={{ background: `conic-gradient(${segments.join(', ') || '#e6e2d8 0 100%'})` }}
        aria-label={`${total} reports by status`}
        role="img"
      >
        <div className="status-donut__hole">
          <strong>{total}</strong>
          <span>reports</span>
        </div>
      </div>
      <div className="status-donut__legend">
        {data.map((item) => (
          <span key={item._id}>
            <i style={{ background: colors[item._id] }} />
            {labels[item._id] || item._id}
            <strong>{item.count}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}
