import { notFound } from "next/navigation";
import { AnalyticsSettingsButton } from "@/components/AnalyticsConsentManager";
import { isLocale } from "@/i18n/config";
import { getAnalyticsCopy } from "@/i18n/analytics";
import { getTermsCopy } from "@/i18n/terms";
import { pageSeoMetadata } from "@/lib/seo";

const updatedAt = "2026-12-27";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getTermsCopy(locale);

  return pageSeoMetadata({
    locale,
    path: "/terms",
    title: copy.title,
    description: copy.description,
  });
}

export default async function TermsPage({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getTermsCopy(locale);
  const analyticsCopy = getAnalyticsCopy(locale);

  return (
    <main className="page policy-page">
      <section className="page-header">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p>{copy.updated}: {updatedAt}</p>
      </section>

      <section className="policy-content" aria-label={copy.title}>
        <p>{copy.intro}</p>
        <article className="ph-no-capture" data-analytics-private>
          <h2>{analyticsCopy.terms.title}</h2>
          <p>{analyticsCopy.terms.body}</p>
          <AnalyticsSettingsButton>{analyticsCopy.terms.open}</AnalyticsSettingsButton>
        </article>
        {copy.sections.map(([title, body]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
