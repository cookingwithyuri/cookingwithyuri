import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getFeaturedRecipe } from "@/lib/recipes";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const featured = getFeaturedRecipe();
  const heroPath = join(process.cwd(), "public", featured.hero_image);
  const heroDataUrl = `data:image/jpeg;base64,${readFileSync(heroPath).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#FAF6EE",
        }}
      >
        <img
          src={heroDataUrl}
          alt=""
          width={520}
          height={630}
          style={{ objectFit: "cover", position: "absolute", right: 0, top: 0 }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: 64,
            width: 680,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#888780",
              marginBottom: 16,
            }}
          >
            From my kitchen in London
          </div>
          <div style={{ display: "flex", fontSize: 68, color: "#2C2C2A" }}>Honest food,</div>
          <div style={{ display: "flex", fontSize: 68, color: "#D85A30" }}>cooked with love.</div>
        </div>
      </div>
    ),
    size
  );
}
