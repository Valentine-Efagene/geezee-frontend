type Props = {
  section: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function FinancePageHeader({
  section,
  title,
  description,
  action,
}: Props) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-stone-500">
          Finance / {section}
        </p>
        <h1 className="mt-1 font-serif text-2xl text-stone-900">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}