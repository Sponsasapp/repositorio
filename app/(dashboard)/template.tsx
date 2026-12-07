/** Remonta a cada navegação: a página nova entra com um leve deslize. */
export default function DashboardTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="page-enter">{children}</div>;
}
