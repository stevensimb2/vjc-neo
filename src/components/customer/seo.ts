import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildLocalBusinessJsonLd,
  buildServicesJsonLd as buildBaseServicesJsonLd,
  serializeJsonLd,
  type ArticleJsonLdInput,
} from "@/lib/seo-schema";
import type { BusinessConfig } from "./site-config";
import { SECURITY_PACKAGES } from "./site-data";

export {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildLocalBusinessJsonLd,
  serializeJsonLd,
  type ArticleJsonLdInput,
};

export function buildServicesJsonLd(config: BusinessConfig) {
  return buildBaseServicesJsonLd(config, SECURITY_PACKAGES);
}
