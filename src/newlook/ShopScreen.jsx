// ============================================================================
// New look — More › Supplies: trusted shops (affiliate links, src/shopLinks.js)
// ============================================================================

import React from "react";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { nl, font, type } from "./theme.js";
import { Card, CardHeader, Row } from "./ui.jsx";
import { SHOP_GROUPS, SHOP_DISCLOSURE } from "../shopLinks.js";

export default function ShopScreen({ shops, onBack, onOpen }) {
  const groups = SHOP_GROUPS.map((g) => ({ ...g, shops: (shops || []).filter((s) => s.group === g.id) })).filter((g) => g.shops.length);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 2, marginLeft: -10 }}>
        <button type="button" onClick={onBack} aria-label="Back to More" style={{ width: 44, height: 44, border: "none", background: "none", color: nl.ink, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <ChevronLeft size={24} strokeWidth={2} />
        </button>
        <h1 style={{ margin: 0, fontFamily: font.display, fontWeight: 400, fontSize: type.title, lineHeight: 1.1 }}>Supplies</h1>
      </div>
      <p style={{ margin: "0 4px", fontSize: 14, color: nl.soft, lineHeight: 1.45 }}>Shops we trust for feed, chicks, seeds and the rest of homestead life. {SHOP_DISCLOSURE}</p>
      {groups.map((g) => (
        <Card key={g.id}>
          <CardHeader title={g.title} />
          {g.shops.map((s, i) => (
            <Row key={s.id} first={i === 0} title={s.name} sub={s.blurb} onClick={() => onOpen(s.url)}
              trailing={<ExternalLink size={18} color={nl.soft} aria-hidden="true" />} />
          ))}
        </Card>
      ))}
    </div>
  );
}
