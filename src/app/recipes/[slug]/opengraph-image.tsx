import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getAllRecipes, getRecipeBySlug } from "@/lib/recipes";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllRecipes().map((recipe) => ({ slug: recipe.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);
  if (!recipe) return new ImageResponse(<div />, size);

  const heroPath = join(process.cwd(), "public", recipe.hero_image);
  const heroBase64 = readFileSync(heroPath).toString("base64");
  const heroDataUrl = `data:image/jpeg;base64,${heroBase64}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#2C2C2A",
        }}
      >
        <img
          src={heroDataUrl}
          alt=""
          width={1200}
          height={630}
          style={{ objectFit: "cover", opacity: 0.55, position: "absolute", inset: 0 }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: 64,
          }}
        >
          <div
            style={{
              display: "flex",
              border: "2px solid #D85A30",
              color: "#FAF6EE",
              padding: "8px 16px",
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              alignSelf: "flex-start",
              marginBottom: 24,
            }}
          >
            {recipe.place.country} · No. {String(recipe.number).padStart(2, "0")}
          </div>
          <div style={{ display: "flex", fontSize: 64, color: "#FAF6EE" }}>{recipe.title}</div>
        </div>
      </div>
    ),
    size
  );
}
