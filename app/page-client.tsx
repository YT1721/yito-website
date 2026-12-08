"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  Clapperboard,
  DraftingCompass,
  Film,
  Gauge,
  Image as ImageIcon,
  Layers3,
  Mail,
  MessageCircle,
  PenTool,
  Phone,
  ScanFace,
  Sparkles,
  Video,
  Wand2,
} from "lucide-react";
import type { SiteContentData } from "../content/site";
import type { IconName } from "../lib/content-types";
import type { WorkContent } from "../content/works";
import type { ServiceContent } from "../content/services";
import ImageWithFallback from "../components/ImageWithFallback";
import ScrollWorldHero from "../components/ScrollWorldHero";

const iconMap = {
  badge: BadgeCheck,
  boxes: Boxes,
  clapperboard: Clapperboard,
  film: Film,
  gauge: Gauge,
  pen: PenTool,
  sparkles: Sparkles,
  wand: Wand2,
} satisfies Record<IconName, typeof Sparkles>;

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

const aiStudioIcons = [
  Sparkles,
  Clapperboard,
  ImageIcon,
  Video,
  ScanFace,
  PenTool,
  Layers3,
  Wand2,
];

export default function HomeClient({
  content,
  hasPhone,
}: {
  content: SiteContentData;
  hasPhone?: boolean;
}) {
  const [phoneValue, setPhoneValue] = useState<string | null>(null);

  async function revealPhone() {
    try {
      const res = await fetch("/api/contact-phone");
      if (!res.ok) return;
      const data = (await res.json()) as { phone?: string | null };
      if (data.phone) setPhoneValue(data.phone);
    } catch {
      /* 网络异常时保持隐藏 */
    }
  }

  const featuredWorks = content.works
    .filter((work) => work.featured)
    .sort((a, b) => a.homepageOrder - b.homepageOrder)
    .slice(0, 6);
  const serviceChapters = content.services.items;

  return (
    <main className="site-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            name: content.navigation.brand,
            description: content.hero.subtitle,
            url: process.env.NEXT_PUBLIC_SITE_URL || "https://yito-visual.com",
            areaServed: "China",
            serviceType: content.services.items.map((service) => service.title),
            email: content.contact.email,
          }),
        }}
      />
      <FloatingNav content={content} />

      {content.scrollWorld.enabled ? (
        <ScrollWorldHero
          hero={content.hero}
          scrollWorld={content.scrollWorld}
        />
      ) : (
        <Chapter id="hero" no={sectionNo(1)} className="hero-chapter">
          <motion.div
            initial="hidden"
            animate="show"
            transition={{ staggerChildren: 0.12, delayChildren: 0.1 }}
            className="hero-copy"
          >
            <motion.div variants={fadeUp} className="brand-lockup">
              <Image
                src="/yito-logo-white-v2.png"
                alt="YITO visual logo"
                width={88}
                height={88}
                priority
              />
            </motion.div>
            <motion.h1 variants={fadeUp}>{content.hero.title}</motion.h1>
            <motion.p variants={fadeUp} className="hero-subtitle">
              {content.hero.subtitle}
            </motion.p>
            <motion.p variants={fadeUp} className="hero-positioning">
              {content.hero.positioning}
            </motion.p>
            {content.hero.tagline ? (
              <motion.p variants={fadeUp} className="hero-tagline">
                {content.hero.tagline}
              </motion.p>
            ) : null}
            <motion.p variants={fadeUp} className="hero-description">
              {content.hero.statement}
            </motion.p>
            <motion.p variants={fadeUp} className="hero-note">
              {content.hero.description}
            </motion.p>
            <motion.div variants={fadeUp} className="hero-tags">
              {content.hero.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </motion.div>
            <motion.div variants={fadeUp} className="green-rule" />
            <motion.div variants={fadeUp} className="hero-actions">
              <a href="#work">{content.hero.primaryCta}</a>
              <a href="#contact">{content.hero.secondaryCta}</a>
            </motion.div>
          </motion.div>
          <CinematicVisual image={content.hero.cover} priority />
        </Chapter>
      )}

      <Chapter
        id="about"
        no={sectionNo(2)}
        title={content.about.title}
        subtitle={content.about.subtitle}
        className="about-chapter"
      >
        <div className="about-background" aria-hidden="true">
          <VisualImage image={content.about.cover} />
        </div>
        <div className="chapter-text">
          {content.about.body.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <div className="capability-row">
            {content.about.capabilities.map((item) => (
              <span key={item.title}>
                <Sparkles size={15} />
                <strong>{item.title}</strong>
                <small>{item.description}</small>
              </span>
            ))}
          </div>
          <p className="statement">{content.about.statement}</p>
        </div>
      </Chapter>

      {serviceChapters.map((service, index) => (
        <ServiceWorldChapter
          key={service.id}
          service={service}
          works={getRelatedWorks(content.works, service.id, service.title)}
          no={sectionNo(index + 3)}
          isReversed={index % 2 === 1}
        />
      ))}

      <Chapter
        id="work"
        no={sectionNo(8)}
        title={content.selectedWorks.title}
        subtitle={content.selectedWorks.subtitle}
        className="works-chapter"
      >
        <div className="works-intro">
          <p>{content.selectedWorks.description}</p>
          <a href="#work" className="text-link">
            {content.selectedWorks.linkLabel} <ArrowUpRight size={14} />
          </a>
        </div>
        <div className="selected-strip">
          {featuredWorks.map((work, index) => (
            <WorkCard key={work.slug} work={work} index={index} />
          ))}
        </div>
      </Chapter>

      <Chapter
        id="ai-studio"
        no={sectionNo(9)}
        title="System & Workflow"
        subtitle="生产系统与工作流程"
        className="ai-studio-chapter"
      >
        <div className="ai-studio-layout">
          <div className="ai-studio-copy">
            <div className="ai-studio-body">
              {content.aiStudio.body.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <strong>{content.aiStudio.statement}</strong>
          </div>
          <div className="ai-studio-panel">
            <VisualImage image={content.aiStudio.cover} />
            <div className="ai-capability-grid">
              {content.aiStudio.capabilities.map((item, index) => (
                <span key={item}>
                  <em>{sectionNo(index + 1)}</em>
                  {(() => {
                    const Icon = aiStudioIcons[index] ?? DraftingCompass;
                    return <Icon size={30} strokeWidth={1.4} />;
                  })()}
                  {item}
                </span>
              ))}
            </div>
          </div>
          <div className="workflow-linear">
            <div className="workflow-linear-heading">
              <p>{content.workflow.title}</p>
              <span>{content.workflow.description}</span>
            </div>
            <ol>
              {content.workflow.steps.map((item, index) => (
                <li key={item.id}>
                  <em>{sectionNo(index + 1)}</em>
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                  <p>{item.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Chapter>

      <Chapter
        id="why"
        no={sectionNo(10)}
        title={content.whyChoose.title}
        subtitle={content.whyChoose.subtitle}
        className="why-chapter"
      >
        <div className="why-background" aria-hidden="true">
          <VisualImage image={content.aiStudio.cover} />
        </div>
        <div className="why-trust-copy">
          <p className="section-intro">{content.whyChoose.description}</p>
          <p>{content.clients.description}</p>
          <div className="why-industries">
            {content.clients.groups.map((group) => (
              <article key={group.title} className="client-group">
                <p>{group.title}</p>
                <h3>{group.subtitle}</h3>
                <div>
                  {group.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="why-grid">
          {content.whyChoose.items.map((item, index) => {
            const Icon = iconMap[item.icon] ?? Sparkles;
            return (
              <article key={item.id} className="why-card">
                <span className="why-card-top">
                  <em>{sectionNo(index + 1)}</em>
                  <Icon size={20} />
                </span>
                <span className="why-card-body">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </span>
              </article>
            );
          })}
        </div>
      </Chapter>

      <Chapter
        id="contact"
        no={sectionNo(11)}
        title={content.contact.title}
        subtitle={content.contact.subtitle}
        className="contact-chapter"
      >
        <div className="contact-list">
          <p>{content.contact.description}</p>
          <small>{content.contact.note}</small>
          <a href="#contact">
            <MessageCircle size={15} />
            {content.contact.wechat}
          </a>
          <a href={`mailto:${content.contact.email}`}>
            <Mail size={15} />
            {content.contact.email}
          </a>
          {phoneValue ? (
            <a href={`tel:${phoneValue}`}>
              <Phone size={15} />
              {phoneValue}
            </a>
          ) : hasPhone ? (
            <button
              type="button"
              className="contact-reveal"
              onClick={revealPhone}
            >
              <Phone size={15} />
              点击显示手机号
            </button>
          ) : null}
          <a href="#work">
            <ArrowUpRight size={15} />
            {content.selectedWorks.linkLabel}
          </a>
          <span>{content.contact.xiaohongshu}</span>
          <span>{content.contact.location}</span>
        </div>
        <CinematicVisual image={content.contact.cover} />
      </Chapter>
    </main>
  );
}

function FloatingNav({ content }: { content: SiteContentData }) {
  return (
    <header className="floating-nav">
      <a href="#hero" aria-label={content.navigation.brand}>
        <Image
          src="/yito-logo-white-v2.png"
          alt="YITO visual logo"
          width={34}
          height={34}
        />
      </a>
      <nav>
        {content.navigation.items.map((item) => (
          <HoverNavLink
            key={item.href}
            href={item.href}
            en={item.label}
            zh={item.zhLabel}
          />
        ))}
        <a href={content.navigation.cta.href} className="nav-cta">
          {content.navigation.cta.label}
        </a>
      </nav>
    </header>
  );
}

function WorkCard({ work, index }: { work: WorkContent; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05, duration: 0.5 }}
      className="selected-card"
    >
      <Link href={`/works/${work.slug}`} className="work-card-link">
        <VisualSurface
          image={work.homeBackground || work.cover}
          className="selected-visual"
        />
        <div className="selected-card-body">
          <span className="work-category">{work.category}</span>
          <h3>{work.title}</h3>
          <p className="work-subtitle">{work.subtitle}</p>
          <p className="work-description">{work.description}</p>
          <div className="work-tag-row">
            {work.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
        <span className="open-work-link">
          {sectionNo(work.homepageOrder)} <ArrowUpRight size={13} />
        </span>
      </Link>
    </motion.article>
  );
}

function ServiceWorldChapter({
  service,
  works,
  no,
  isReversed,
}: {
  service: ServiceContent;
  works: WorkContent[];
  no: string;
  isReversed: boolean;
}) {
  const Icon = iconMap[service.icon] ?? Sparkles;
  const visibleWorks = works.slice(0, 6);
  const hasMore = works.length > visibleWorks.length;
  const [activeWorkSlug, setActiveWorkSlug] = useState(
    visibleWorks[0]?.slug ?? "service-cover",
  );
  const isMobile = useIsMobile();
  const backgroundLayers = [
    { key: "service-cover", image: service.cover },
    ...visibleWorks.map((work) => ({
      key: work.slug,
      image: work.homeBackground || work.cover,
    })),
  ];

  return (
    <Chapter
      id={service.id}
      no={no}
      title={service.title}
      subtitle={service.subtitle}
      className={`service-world-chapter ${isReversed ? "is-reversed" : ""}`}
    >
      <div className="service-world-background" aria-hidden="true">
        {backgroundLayers
          .filter((layer) => !isMobile || layer.key === activeWorkSlug)
          .map((layer) => (
            <div
              className={`service-bg-layer ${
                activeWorkSlug === layer.key ? "is-active" : ""
              }`}
              key={layer.key}
            >
              <VisualImage image={layer.image} />
            </div>
          ))}
      </div>
      <div className="service-world-copy">
        <Icon size={22} />
        <p>{service.description}</p>
        <div className="service-scenes">
          {service.scenes.map((scene) => (
            <span key={scene}>{scene}</span>
          ))}
        </div>
        <Link href={`/works?service=${service.id}`} className="text-link">
          查看全部相关案例 <ArrowUpRight size={14} />
        </Link>
      </div>
      <div className="service-related-works">
        <span>Related Work</span>
        {visibleWorks.length ? (
          visibleWorks.map((work) => (
            <Link
              href={`/works/${work.slug}`}
              key={work.slug}
              className={`service-related-card ${
                activeWorkSlug === work.slug ? "is-active" : ""
              }`}
              onFocus={() => setActiveWorkSlug(work.slug)}
              onMouseEnter={() => setActiveWorkSlug(work.slug)}
            >
              <span className="service-related-index">
                {sectionNo(work.homepageOrder)}
              </span>
              <small>{work.category}</small>
              <strong>{work.title}</strong>
              <em>{work.subtitle}</em>
            </Link>
          ))
        ) : (
          <p>相关案例整理中。</p>
        )}
        {hasMore ? (
          <Link href={`/works?service=${service.id}`} className="service-more">
            还有 {works.length - visibleWorks.length} 个案例
            <ArrowUpRight size={13} />
          </Link>
        ) : null}
      </div>
    </Chapter>
  );
}

function getRelatedWorks(
  works: WorkContent[],
  serviceId: string,
  serviceTitle: string,
) {
  return works
    .filter((work) => {
      const serviceText = work.services.join(" ");
      return (
        work.serviceIds.includes(serviceId) ||
        work.services.includes(serviceTitle) ||
        work.category.includes(serviceTitle) ||
        serviceText.includes(serviceTitle)
      );
    })
    .sort((a, b) => {
      const rankA = a.serviceRanks?.[serviceId] ?? Number.MAX_SAFE_INTEGER;
      const rankB = b.serviceRanks?.[serviceId] ?? Number.MAX_SAFE_INTEGER;
      return rankA - rankB || a.homepageOrder - b.homepageOrder;
    });
}

function HoverNavLink({
  href,
  en,
  zh,
}: {
  href: string;
  en: string;
  zh: string;
}) {
  return (
    <a href={href} className="hover-nav-link" aria-label={zh}>
      <span className="nav-en">{en}</span>
      <span className="nav-zh">{zh}</span>
    </a>
  );
}

function Chapter({
  id,
  no,
  title,
  subtitle,
  className = "",
  children,
}: {
  id?: string;
  no: string;
  title?: string;
  subtitle?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.22 }}
      transition={{ duration: 0.68, ease: "easeOut" }}
      className={`chapter ${className}`}
    >
      <span className="chapter-no">{no}</span>
      {title ? (
        <div className="chapter-heading">
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      ) : null}
      {children}
    </motion.section>
  );
}

function CinematicVisual({
  image,
  priority,
}: {
  image: string;
  priority?: boolean;
}) {
  return (
    <div className="cinematic-visual has-image">
      <VisualImage image={image} priority={priority} />
    </div>
  );
}

function VisualSurface({
  image,
  className,
}: {
  image: string;
  className: string;
}) {
  return (
    <div className={`${className} has-image`}>
      <VisualImage image={image} />
    </div>
  );
}

function VisualImage({
  image,
  priority,
}: {
  image: string;
  priority?: boolean;
}) {
  return (
    <ImageWithFallback
      src={image}
      alt=""
      className="visual-media"
      priority={priority}
      sizes="(max-width: 820px) 100vw, 50vw"
    />
  );
}

function sectionNo(value: number) {
  return String(value).padStart(2, "0");
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 820px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isMobile;
}
