export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="center-box">
      <div className="spinner" />
      <p className="muted">{text}</p>
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="center-box">
      <h3>{title}</h3>
      {children}
    </div>
  );
}
