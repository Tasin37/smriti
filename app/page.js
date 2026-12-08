import BirthdayExperience from "@/components/BirthdayExperience";
import { decodeCardConfig } from "@/lib/cardCodec";

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const encodedCard = typeof params?.card === "string" ? params.card : "";
  const config = encodedCard ? decodeCardConfig(encodedCard) : null;

  if (!config) {
    return {
      title: "Smriti — Mobile Birthday Keepsake & Digital Wish Card",
      description:
        "Create and share a mobile-first birthday envelope, letter, interactive candle cake, and keepsake scrapbook.",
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

  return <BirthdayExperience initialEncodedCard={encodedCard} />;
}
