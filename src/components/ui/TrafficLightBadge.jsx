import {
  normalizeTrafficLightRating,
  trafficLightLabel,
  TRAFFIC_LIGHT_BADGE_STYLES,
} from '../../lib/domain/trafficLight';

export default function TrafficLightBadge({ rating, large = false }) {
  const key = normalizeTrafficLightRating(rating);
  const style =
    TRAFFIC_LIGHT_BADGE_STYLES[key] ?? {
      bg: '#f1f5f9',
      text: '#475569',
      border: '#e2e8f0',
    };

  return (
    <span
      className={`badge ${large ? 'badge-lg' : ''}`}
      style={{
        background: style.bg,
        color: style.text,
        borderColor: style.border,
      }}
    >
      {key === 'NOT_RATED' ? trafficLightLabel(rating) : key}
    </span>
  );
}
