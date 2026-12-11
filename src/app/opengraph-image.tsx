import { ImageResponse } from "next/og";
import { COLORS } from "@/ui/tokens";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        backgroundColor: COLORS.azulProfundo,
        color: COLORS.branco,
        borderTop: `12px solid ${COLORS.dourado}`,
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 28,
          color: COLORS.ouroClaro,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        Aquidauana-MS · Diocese de Jardim
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "18px",
        }}
      >
        <div
          style={{
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.15,
            color: COLORS.branco,
          }}
        >
          Paróquia Nossa Senhora da Imaculada Conceição
        </div>
        <div
          style={{
            fontSize: 30,
            color: COLORS.ouroClaro,
          }}
        >
          Horários, agenda, notícias, fotos e transmissão das celebrações
        </div>
      </div>

      <div
        style={{
          display: "flex",
          fontSize: 24,
          color: COLORS.marfim,
        }}
      >
        Missionários Redentoristas (C.Ss.R.) · Pascom
      </div>
    </div>,
    { ...size },
  );
}
