import {
  DRAFT_SLOTS,
  TEAM_SEASON_BY_ID,
  type SelectedDraftPlayer,
} from "../app/game-data";

export function getPlayerInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2);
  return parts.map((part) => part[0]).join("").slice(0, 2);
}

export function getSquadTitle(players: readonly SelectedDraftPlayer[]): string {
  const years = players
    .map((player) => Number(TEAM_SEASON_BY_ID[player.teamSeasonId]?.season.slice(0, 4)))
    .filter(Number.isFinite);
  const nationalityCounts = players.reduce<Record<string, number>>((counts, player) => {
    counts[player.nationality] = (counts[player.nationality] ?? 0) + 1;
    return counts;
  }, {});
  const mostFromOneNation = Math.max(0, ...Object.values(nationalityCounts));
  const uniqueClubs = new Set(
    players.map((player) => TEAM_SEASON_BY_ID[player.teamSeasonId]?.club),
  ).size;

  if (years.length && Math.max(...years) - Math.min(...years) >= 15) {
    return "세대 초월 스쿼드";
  }
  if (mostFromOneNation >= 5) return "황금 세대";
  if (uniqueClubs <= 4) return "클럽 DNA";
  return "갈락티코";
}

function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

export async function makeSquadImage(
  players: readonly SelectedDraftPlayer[],
  nickname: string,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");

  const safeNickname = nickname.trim().slice(0, 20) || "익명 감독";
  const pitch = { x: 64, y: 210, width: 952, height: 1060 };

  context.fillStyle = "#07130f";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const glow = context.createRadialGradient(540, 620, 80, 540, 620, 740);
  glow.addColorStop(0, "rgba(92, 212, 119, .16)");
  glow.addColorStop(1, "rgba(7, 19, 15, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#c9ff3d";
  context.font = "800 27px Arial, sans-serif";
  context.fillText("HE KNOWS THE BALL", 66, 68);
  context.fillStyle = "#f3f6ee";
  context.font = '900 48px "Malgun Gothic", Arial, sans-serif';
  context.fillText(`${safeNickname}의 베스트 XI`, 64, 130);
  context.fillStyle = "rgba(243, 246, 238, .62)";
  context.font = '600 22px "Malgun Gothic", Arial, sans-serif';
  context.fillText(
    `4-3-3  ·  ${getSquadTitle(players)}  ·  ${new Intl.DateTimeFormat("ko-KR").format(new Date())}`,
    66,
    172,
  );

  roundRect(context, pitch.x, pitch.y, pitch.width, pitch.height, 28);
  context.fillStyle = "#123b2b";
  context.fill();
  context.save();
  roundRect(context, pitch.x, pitch.y, pitch.width, pitch.height, 28);
  context.clip();
  for (let stripe = 0; stripe < 8; stripe += 1) {
    context.fillStyle = stripe % 2 === 0 ? "rgba(255,255,255,.025)" : "rgba(0,0,0,.045)";
    context.fillRect(
      pitch.x + (stripe * pitch.width) / 8,
      pitch.y,
      pitch.width / 8,
      pitch.height,
    );
  }
  context.restore();

  context.strokeStyle = "rgba(224, 244, 218, .58)";
  context.lineWidth = 3;
  roundRect(context, pitch.x + 18, pitch.y + 18, pitch.width - 36, pitch.height - 36, 10);
  context.stroke();
  context.beginPath();
  context.moveTo(pitch.x + 18, pitch.y + pitch.height / 2);
  context.lineTo(pitch.x + pitch.width - 18, pitch.y + pitch.height / 2);
  context.stroke();
  context.beginPath();
  context.arc(pitch.x + pitch.width / 2, pitch.y + pitch.height / 2, 105, 0, Math.PI * 2);
  context.stroke();
  context.strokeRect(pitch.x + 310, pitch.y + 18, 332, 135);
  context.strokeRect(pitch.x + 310, pitch.y + pitch.height - 153, 332, 135);

  const playerBySlot = new Map(players.map((player) => [player.slotId, player]));
  for (const slot of DRAFT_SLOTS) {
    const player = playerBySlot.get(slot.id);
    if (!player) continue;
    const team = TEAM_SEASON_BY_ID[player.teamSeasonId];
    const centerX = pitch.x + (slot.x / 100) * pitch.width;
    const centerY = pitch.y + (slot.y / 100) * pitch.height;
    const width = 198;
    const height = 112;
    const x = centerX - width / 2;
    const y = centerY - height / 2;

    context.shadowColor = "rgba(0, 0, 0, .28)";
    context.shadowBlur = 18;
    context.shadowOffsetY = 8;
    roundRect(context, x, y, width, height, 18);
    context.fillStyle = "#0b1f19";
    context.fill();
    context.shadowColor = "transparent";
    context.fillStyle = team?.colors[0] ?? "#c9ff3d";
    roundRect(context, x + 7, y + 7, 42, height - 14, 12);
    context.fill();
    context.fillStyle = "#f3f6ee";
    context.textAlign = "center";
    context.font = "800 20px Arial, sans-serif";
    context.fillText(getPlayerInitials(player.name), x + 28, y + 63);
    context.textAlign = "left";
    context.font = '800 20px "Malgun Gothic", Arial, sans-serif';
    const displayName = player.name.length > 13 ? `${player.name.slice(0, 12)}…` : player.name;
    context.fillText(displayName, x + 60, y + 44);
    context.fillStyle = "rgba(243, 246, 238, .64)";
    context.font = '600 14px "Malgun Gothic", Arial, sans-serif';
    context.fillText(
      `${team?.shortClub ?? "클럽"} · ${team?.season ?? "시즌"}`,
      x + 60,
      y + 72,
    );
    context.fillStyle = "#c9ff3d";
    context.font = "800 13px Arial, sans-serif";
    context.fillText(player.positions.join(" / "), x + 60, y + 94);
  }

  context.textAlign = "center";
  context.fillStyle = "rgba(243, 246, 238, .48)";
  context.font = '600 17px "Malgun Gothic", Arial, sans-serif';
  context.fillText("축구 역사 랜덤 드래프트 · FREE PLAY", 540, 1320);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Image export failed."));
    }, "image/png");
  });
}
