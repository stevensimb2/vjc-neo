import type { ReactElement } from "react";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export interface BrandOgCardProps {
  businessName: string;
  phoneDisplay: string;
  siteHost: string;
}

export interface ArticleOgCardProps extends BrandOgCardProps {
  title: string;
  category?: string | null;
  targetArea?: string | null;
}

export function extractSiteHost(siteUrl: string): string {
  try {
    return new URL(siteUrl).host || "vjc.my.id";
  } catch {
    return "vjc.my.id";
  }
}

function truncateText(input: string, maxLength: number): string {
  const normalized = input.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

function getArticleTitleFontSize(length: number): number {
  if (length <= 55) return 50;
  if (length <= 90) return 42;
  return 36;
}

function CardShell({
  businessName,
  phoneDisplay,
  siteHost,
  children,
}: BrandOgCardProps & { children: ReactElement }): ReactElement {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "54px 64px",
        backgroundImage:
          "linear-gradient(135deg, #0F172A 0%, #0B1224 55%, #111B38 100%)",
        color: "#FFFFFF",
        fontFamily: "sans-serif",
      }}
    >
      {/* Subtle outer border frame */}
      <div
        style={{
          position: "absolute",
          top: 24,
          right: 24,
          bottom: 24,
          left: 24,
          display: "flex",
          border: "1px solid rgba(148, 163, 184, 0.18)",
        }}
      />

      {/* Corner viewfinder accents (cyan & amber) */}
      <div
        style={{
          position: "absolute",
          top: 23,
          left: 23,
          width: 42,
          height: 42,
          display: "flex",
          borderTop: "4px solid #0EA5E9",
          borderLeft: "4px solid #0EA5E9",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 23,
          right: 23,
          width: 42,
          height: 42,
          display: "flex",
          borderTop: "4px solid #F59E0B",
          borderRight: "4px solid #F59E0B",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 23,
          left: 23,
          width: 42,
          height: 42,
          display: "flex",
          borderBottom: "4px solid #F59E0B",
          borderLeft: "4px solid #F59E0B",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 23,
          right: 23,
          width: 42,
          height: 42,
          display: "flex",
          borderBottom: "4px solid #0EA5E9",
          borderRight: "4px solid #0EA5E9",
        }}
      />

      {/* Top Brand Header */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 12,
              backgroundColor: "#1B0D8E",
              border: "2px solid #0EA5E9",
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.04em",
              color: "#FFFFFF",
            }}
          >
            VJC
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            <span
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: "-0.02em",
              }}
            >
              {businessName}
            </span>
            <span
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: "#38BDF8",
              }}
            >
              CCTV &amp; Sistem Keamanan
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            padding: "10px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.9)",
            border: "1px solid rgba(16, 185, 129, 0.45)",
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 999,
              backgroundColor: "#10B981",
              display: "flex",
            }}
          />
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "#D1FAE5",
            }}
          >
            Jabodetabek • Survey Gratis
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          flex: 1,
          paddingTop: 28,
          paddingBottom: 24,
        }}
      >
        {children}
      </div>

      {/* Bottom Footer Bar */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          paddingTop: 22,
          borderTop: "1px solid rgba(148, 163, 184, 0.22)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span
            style={{
              fontSize: 21,
              fontWeight: 700,
              color: "#38BDF8",
              letterSpacing: "0.01em",
            }}
          >
            {siteHost}
          </span>
          <span
            style={{
              fontSize: 18,
              color: "#64748B",
            }}
          >
            •
          </span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 500,
              color: "#94A3B8",
            }}
          >
            Instalasi Rapi &amp; Bergaransi Resmi
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            padding: "10px 20px",
            borderRadius: 10,
            backgroundColor: "rgba(16, 185, 129, 0.14)",
            border: "1px solid #10B981",
          }}
        >
          <span
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "#6EE7B7",
            }}
          >
            WhatsApp: {phoneDisplay}
          </span>
        </div>
      </div>
    </div>
  );
}

export function renderBrandOgCard(props: BrandOgCardProps): ReactElement {
  const trustItems: Array<{ label: string; color: string }> = [
    { label: "Survey Gratis", color: "#0EA5E9" },
    { label: "Pasang 1 Hari", color: "#F59E0B" },
    { label: "Pantau 24 Jam", color: "#0EA5E9" },
    { label: "Garansi Resmi", color: "#F59E0B" },
  ];

  return (
    <CardShell {...props}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 5,
              height: 24,
              backgroundColor: "#0EA5E9",
              display: "flex",
            }}
          />
          <span
            style={{
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#7DD3FC",
            }}
          >
            SPESIALIS CCTV, IP CAMERA &amp; ACCESS CONTROL
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: "-0.03em",
            color: "#FFFFFF",
            maxWidth: 980,
          }}
        >
          Jasa Pasang CCTV &amp; Sistem Keamanan Profesional
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 23,
            fontWeight: 500,
            lineHeight: 1.45,
            color: "#CBD5E1",
            maxWidth: 920,
          }}
        >
          Instalasi rapi untuk rumah, ruko, kantor, dan gudang. Garansi resmi
          &amp; pantau live 24 jam via HP.
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 16,
            marginTop: 8,
          }}
        >
          {trustItems.map((item) => (
            <div
              key={item.label}
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                padding: "10px 18px",
                borderRadius: 8,
                backgroundColor: "rgba(30, 41, 59, 0.85)",
                border: "1px solid rgba(148, 163, 184, 0.25)",
              }}
            >
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 999,
                  backgroundColor: item.color,
                  display: "flex",
                }}
              />
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#F8FAFC",
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

export function renderArticleOgCard(props: ArticleOgCardProps): ReactElement {
  const category = props.category?.trim() || null;
  const targetArea = props.targetArea?.trim() || null;
  const cleanTitle = truncateText(props.title, 120);
  const titleSize = getArticleTitleFontSize(cleanTitle.length);

  return (
    <CardShell
      businessName={props.businessName}
      phoneDisplay={props.phoneDisplay}
      siteHost={props.siteHost}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 26,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
          }}
        >
          {category && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 18px",
                borderRadius: 8,
                backgroundColor: "#1B0D8E",
                border: "1px solid rgba(14, 165, 233, 0.65)",
                fontSize: 18,
                fontWeight: 700,
                color: "#FFFFFF",
              }}
            >
              {truncateText(category, 32)}
            </div>
          )}

          {targetArea && (
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 9,
                padding: "8px 18px",
                borderRadius: 8,
                backgroundColor: "rgba(30, 41, 59, 0.9)",
                border: "1px solid rgba(245, 158, 11, 0.55)",
              }}
            >
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 999,
                  backgroundColor: "#F59E0B",
                  display: "flex",
                }}
              />
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#FDE68A",
                }}
              >
                {truncateText(targetArea, 32)}
              </span>
            </div>
          )}

          {!category && !targetArea && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 18px",
                borderRadius: 8,
                backgroundColor: "#1B0D8E",
                border: "1px solid rgba(14, 165, 233, 0.65)",
                fontSize: 18,
                fontWeight: 700,
                color: "#FFFFFF",
              }}
            >
              Artikel &amp; Panduan CCTV
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: titleSize,
            fontWeight: 800,
            lineHeight: 1.18,
            letterSpacing: "-0.025em",
            color: "#FFFFFF",
            maxWidth: 1030,
          }}
        >
          {cleanTitle}
        </div>

        <div
          style={{
            display: "flex",
            width: 240,
            height: 5,
            borderRadius: 999,
            backgroundImage: "linear-gradient(90deg, #0EA5E9 0%, #F59E0B 100%)",
          }}
        />

        <div
          style={{
            display: "flex",
            fontSize: 21,
            fontWeight: 500,
            color: "#CBD5E1",
          }}
        >
          Panduan Teknis &amp; Estimasi Pasang CCTV • {props.businessName} (VJC)
        </div>
      </div>
    </CardShell>
  );
}
