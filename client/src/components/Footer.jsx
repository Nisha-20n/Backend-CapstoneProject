export default function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} ShopEase · MERN Stack Capstone Project</p>
      <p className="muted small">Demo store. Payments are simulated and no real card data is collected.</p>
    </footer>
  );
}
