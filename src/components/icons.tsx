export function Star({ on }: { on: boolean }) {
  return (
    <svg className="star" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3L2.8 9.5l6.4-.9z"
        fill={on ? '#FBBC04' : '#fff'} stroke={on ? '#A87700' : '#8894A8'} strokeWidth="1.6" strokeLinejoin="round"
      />
    </svg>
  );
}

export const Stars = ({ n }: { n: number }) => (
  <span className="stars" role="img" aria-label={`별 3개 가운데 ${n}개`}>{[1, 2, 3].map((i) => <Star key={i} on={i <= n} />)}</span>
);

/** 맞음(동그라미)·틀림(엑스) 표시 */
export function Mark({ right }: { right: boolean }) {
  return (
    <svg className="mark" viewBox="0 0 24 24" role="img" aria-label={right ? '맞음' : '틀림'} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
      {right ? <circle cx="12" cy="12" r="8" /> : <path d="M5 5l14 14M19 5 5 19" />}
    </svg>
  );
}

export const Check = () => (
  <svg className="check" viewBox="0 0 24 24" role="img" aria-label="다 했어요" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13l6 6L20 6" /></svg>
);
