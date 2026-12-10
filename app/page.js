import BirthdayExperience from "@/components/BirthdayExperience";
import { DEFAULT_BIRTHDAY_CONFIG } from "@/data/birthdayConfig";
import { decodeCardConfig, mergeCardConfig } from "@/lib/cardCodec";
import {
  decodeCardBlobReference,
  isCardBlobReference,
} from "@/lib/cardBlobReference";
import { notFound } from "next/navigation";

async function getCardConfig(encodedCard) {
  if (isCardBlobReference(encodedCard)) {
    const blobUrl = decodeCardBlobReference(encodedCard);
    if (!blobUrl) return null;

    try {
      const response = await fetch(blobUrl, { cache: "force-cache" });
      if (!response.ok) return null;
      const config = await response.json();
      if (!config || typeof config !== "object" || Array.isArray(config)) return null;
      return mergeCardConfig(DEFAULT_BIRTHDAY_CONFIG, config);
    } catch {
      return null;
    }
  }

  return decodeCardConfig(encodedCard);
}

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const encodedCard = typeof params?.card === "string" ? params.card : "";
  const config = encodedCard ? await getCardConfig(encodedCard) : null;

  if (!config) {
    return {
      title: encodedCard ? "Shared card unavailable · Smriti" : "Smriti — Mobile Birthday Keepsake & Digital Wish Card",
      description:
        encodedCard
          ? "This shareable card link is invalid or unavailable."
          : "Create and share a mobile-first birthday envelope, letter, interactive candle cake, and keepsake scrapbook.",
    };
  }

  return {
    title: `Happy Birthday, ${config.recipientName}! · Keepsake from ${config.senderName}`,
    description: `${config.senderName} sent you an interactive birthday letter and keepsake card.`,
  };
}

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const encodedCard = typeof params?.card === "string" ? params.card : "";
  if (!encodedCard) return <BirthdayExperience />;

  const config = await getCardConfig(encodedCard);
  if (!config && isCardBlobReference(encodedCard)) notFound();

  return <BirthdayExperience initialEncodedCard={encodedCard} initialConfig={config} />;
}
