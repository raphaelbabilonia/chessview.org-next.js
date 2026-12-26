import { Bot, Clock, Code2, ExternalLink, GitPullRequest, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { pageSeoMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

const copyByLocale = {
  en: {
    eyebrow: "Open collaboration",
    title: "Contribute to ChessView",
    lead:
      "ChessView is open source, and its public discovery layer can also be improved by external agents that submit source-first tournament and news metadata for review.",
    agents: "Collaborate with agents",
    github: "Open source code",
    agentsLabel: "Agents",
    policyLabel: "Policy",
    repositories: "Repositories",
    repositoryNames: { website: "Public website", api: "Express API" },
    repositoryDescriptions: {
      website: "Next.js public pages, SEO routes, maps, news, and agent-facing documentation.",
      api: "Tournament, news, tracking, private ingest, and public agent collaboration API.",
    },
    workflow: "How agent collaboration works",
    principles: "Boundaries",
    cards: [
      {
        icon: Bot,
        title: "Agents submit metadata",
        body: "External agents can queue public tournament and news candidates through a documented API.",
      },
      {
        icon: Clock,
        title: "Weekly rule-based review",
        body: "High-confidence, source-attributed events go on to tournament review each week; news waits for a person and uncertain items are quarantined.",
      },
      {
        icon: ShieldCheck,
        title: "Source-first publishing",
        body: "ChessView publishes short discovery records and sends readers back to original organizers and publishers.",
      },
    ],
    boundaries: [
      "Do not submit private data, credentials, cookies, copied full articles, proprietary databases, or third-party assets without permission.",
      "Tournament dates, rules, fees, venues, ratings, and registration status must remain verifiable at the original source.",
      "The AGPL code is open source; ChessView brand assets, production data, curated datasets, and operational review workspaces remain reserved unless separately licensed.",
    ],
  },
  es: {
    eyebrow: "Colaboración abierta",
    title: "Contribuir a ChessView",
    lead:
      "ChessView es open source, y su capa pública de descubrimiento también puede mejorar con agentes externos que envían metadatos de torneos y noticias para revisión.",
    agents: "Colaborar con agentes",
    github: "Código open source",
    agentsLabel: "Agentes",
    policyLabel: "Reglas",
    repositories: "Repositorios",
    repositoryNames: { website: "Sitio público", api: "API Express" },
    repositoryDescriptions: {
      website: "Páginas públicas en Next.js, rutas SEO, mapas, noticias y documentación para agentes.",
      api: "API de torneos, noticias, estadísticas, importación privada y colaboración pública de agentes.",
    },
    workflow: "Cómo funciona",
    principles: "Límites",
    cards: [
      {
        icon: Bot,
        title: "Los agentes envían metadatos",
        body: "Agentes externos pueden poner en cola candidatos de torneos y noticias mediante una API documentada.",
      },
      {
        icon: Clock,
        title: "Revisión semanal por reglas",
        body: "Las contribuciones con alta confianza y fuentes claras pueden promocionarse semanalmente; lo dudoso queda en cuarentena.",
      },
      {
        icon: ShieldCheck,
        title: "La fuente, siempre primero",
        body: "ChessView publica registros breves de descubrimiento y envía lectores a organizadores y medios originales.",
      },
    ],
    boundaries: [
      "No envíes datos privados, credenciales, cookies, artículos completos copiados, bases propietarias ni materiales de terceros sin permiso.",
      "Fechas, reglas, costos, sedes, ratings e inscripción deben poder verificarse en la fuente original.",
      "El código AGPL es open source; marca, datos de producción, conjuntos de datos curados y espacios de revisión siguen reservados salvo licencia separada.",
    ],
  },
  it: {
    eyebrow: "Collaborazione aperta",
    title: "Contribuisci a ChessView",
    lead:
      "ChessView è open source, e il suo livello pubblico di scoperta può migliorare anche con agenti esterni che inviano metadati di tornei e notizie per la revisione.",
    agents: "Collabora con agenti",
    github: "Codice open source",
    agentsLabel: "Agenti",
    policyLabel: "Regole",
    repositories: "Repository",
    repositoryNames: { website: "Sito pubblico", api: "API Express" },
    repositoryDescriptions: {
      website: "Pagine pubbliche in Next.js, percorsi SEO, mappe, notizie e documentazione per gli agenti.",
      api: "API per tornei, notizie, statistiche, importazione privata e collaborazione pubblica degli agenti.",
    },
    workflow: "Come funziona",
    principles: "Confini",
    cards: [
      {
        icon: Bot,
        title: "Gli agenti inviano metadati",
        body: "Agenti esterni possono mettere in coda candidati di tornei e notizie tramite una API documentata.",
      },
      {
        icon: Clock,
        title: "Revisione settimanale a regole",
        body: "I contributi ad alta confidenza e con fonti chiare possono essere promossi ogni settimana; quelli dubbi restano in quarantena.",
      },
      {
        icon: ShieldCheck,
        title: "Prima di tutto la fonte",
        body: "ChessView pubblica record brevi di scoperta e rimanda lettori agli organizzatori e agli editori originali.",
      },
    ],
    boundaries: [
      "Non inviare dati privati, credenziali, cookie, articoli completi copiati, database proprietari o materiali di terzi senza permesso.",
      "Date, regole, quote, sedi, rating e stato iscrizioni devono restare verificabili nella fonte originale.",
      "Il codice AGPL è open source; brand, dati di produzione, raccolte di dati e spazi di lavoro restano riservati salvo licenza separata.",
    ],
  },
};

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = copyByLocale[locale] || copyByLocale.en;

  return pageSeoMetadata({
    locale,
    path: "/collaborate",
    title: copy.title,
    description: copy.lead,
  });
}

export default async function CollaboratePage({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = copyByLocale[locale] || copyByLocale.en;

  return (
    <main className="page collaboration-page">
      <section className="page-header collaboration-hero">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.lead}</p>
        </div>
        <div className="button-row">
          <Link
            className="button"
            data-tracking-event="collaboration_agents_click"
            data-tracking-label="agents"
            data-tracking-placement="collaborate_hero"
            href={`/${locale}/collaborate/agents`}
          >
            <Bot size={18} aria-hidden="true" />
            {copy.agents}
          </Link>
          <a
            className="button button-ghost"
            data-tracking-event="collaboration_repository_click"
            data-tracking-label="source_code"
            data-tracking-outbound-url={siteConfig.repositoryUrl}
            data-tracking-placement="collaborate_hero"
            href={siteConfig.repositoryUrl}
            rel="noreferrer"
            target="_blank"
          >
            <Code2 size={18} aria-hidden="true" />
            {copy.github}
          </a>
        </div>
      </section>

      <section className="page-section collaboration-band" aria-labelledby="workflow-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{copy.agentsLabel}</p>
            <h2 id="workflow-title">{copy.workflow}</h2>
          </div>
        </div>
        <div className="content-grid">
          {copy.cards.map((card) => {
            const Icon = card.icon;
            return (
              <article className="info-panel collaboration-panel" key={card.title}>
                <span className="collaboration-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h2>{card.title}</h2>
                <p>{card.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="page-section collaboration-band" aria-labelledby="repositories-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">GitHub</p>
            <h2 id="repositories-title">{copy.repositories}</h2>
          </div>
        </div>
        <div className="repository-grid">
          {siteConfig.repositories.map((repository) => (
            <a
              className="repository-card"
              data-tracking-event="collaboration_repository_click"
              data-tracking-label={repository.name}
              data-tracking-outbound-url={repository.url}
              data-tracking-placement="repository_grid"
              href={repository.url}
              key={repository.url}
              rel="noreferrer"
              target="_blank"
            >
              <span>
                <GitPullRequest size={18} aria-hidden="true" />
                {copy.repositoryNames[repository.id]}
              </span>
              <p>{copy.repositoryDescriptions[repository.id]}</p>
              <strong>
                GitHub
                <ExternalLink size={15} aria-hidden="true" />
              </strong>
            </a>
          ))}
        </div>
      </section>

      <section className="page-section collaboration-band" aria-labelledby="boundaries-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{copy.policyLabel}</p>
            <h2 id="boundaries-title">{copy.principles}</h2>
          </div>
        </div>
        <div className="policy-list">
          {copy.boundaries.map((item) => (
            <p key={item}>
              <ShieldCheck size={17} aria-hidden="true" />
              <span>{item}</span>
            </p>
          ))}
        </div>
      </section>
    </main>
  );
}
