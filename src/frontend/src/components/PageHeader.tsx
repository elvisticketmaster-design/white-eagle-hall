interface PageHeaderProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}

export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <header className="border-b border-border bg-card px-6 py-10 md:px-12">
      <div className="mx-auto max-w-6xl">
        {children && <div className="mb-3">{children}</div>}
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 max-w-2xl font-body text-base text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
}
