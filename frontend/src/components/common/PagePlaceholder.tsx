interface PagePlaceholderProps {
  title: string
  subtitle?: string
}

export function PagePlaceholder({ title, subtitle }: PagePlaceholderProps) {
  return (
    <section className="rounded-xl border border-brand-charcoal/10 bg-brand-white p-6 shadow-xs">
      <h1 className="text-2xl font-bold tracking-tight text-brand-charcoal">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-1 text-sm text-brand-charcoal/70">{subtitle}</p>
      ) : null}
    </section>
  )
}
