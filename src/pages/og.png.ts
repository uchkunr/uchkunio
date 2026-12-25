export const prerender = true;
import { html } from "satori-html";
import avatar from "../assets/og-avatar.jpg?inline";
import { SITE } from "@/config/site";
import { COLORS, FAMILY, HEIGHT, WIDTH, renderCard } from "@/lib/og";

// The portrait is bundled so the card does not depend on GitHub at build time.
export function GET() {
  return renderCard(html(`
    <div style="display:flex;flex-direction:column;box-sizing:border-box;width:${WIDTH}px;height:${HEIGHT}px;padding:64px 80px;background:${COLORS.bg};color:${COLORS.fg};font-family:'${FAMILY}'">
      <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:24px;border-bottom:1px solid ${COLORS.line}">
        <div style="font-size:24px;font-weight:600">uchkun.io</div>
        <div style="font-size:19px;font-weight:600;letter-spacing:0.12em;color:${COLORS.fg2}">ENGINEERING / WRITING</div>
      </div>
      <div style="display:flex;flex:1;justify-content:space-between;align-items:center">
        <div style="display:flex;flex-direction:column;width:720px">
          <div style="font-size:76px;font-weight:600;line-height:1.05;letter-spacing:-0.03em">${SITE.name}</div>
          <div style="margin-top:20px;font-size:32px;line-height:1.2;color:#bbbbbb">Backend engineer in Tashkent</div>
          <div style="margin-top:24px;font-size:25px;line-height:1.3;color:${COLORS.fg2}">Building scalable systems, APIs and databases.</div>
        </div>
        <div style="display:flex;padding:10px;border:1px solid #333333;border-radius:135px">
          <img src="${avatar}" width="228" height="228" style="border-radius:114px" />
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:24px;border-top:1px solid ${COLORS.line};font-size:22px;font-weight:600;color:${COLORS.fg2}">
        <div>TypeScript · Node.js · PostgreSQL</div>
        <div>TASHKENT, UZBEKISTAN</div>
      </div>
    </div>
  `));
}
