// ============================================================================
// New look — More › Supplies: curated gear (src/supplyPicks.js) and trusted
// shops, with affiliate tracking from app_config (src/shopLinks.js).
// ----------------------------------------------------------------------------
// Picked for you (gear for the hobbies turned on) · Browse by topic · Shop by
// store. Every link opens in the system browser via onOpen.
// ============================================================================

import React, { useMemo, useState } from "react";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { nl, font, type } from "./theme.js";
import { Card, CardHeader, Row, Chip } from "./ui.jsx";
import { SHOP_GROUPS, SHOP_DISCLOSURE } from "../shopLinks.js";
import { PICK_GROUPS } from "../supplyPicks.js";

const FOR_YOU_MAX = 8;

function PickRow({ p, first, onOpen }) {
  return (
    <Row first={first} onClick={() => onOpen(p.url)}
      ariaLabel={`${p.name}, ${p.brand}. ${p.why} At ${p.shopName}, opens in your browser.`}
      title={p.name}
      sub={(
        <>
          <span style={{ display: "block", color: nl.ink, opacity: 0.85, marginTop: 2 }}>{p.why}</span>
          <span style={{ display: "block", marginTop: 3 }}>{p.brand === p.shopName ? `From ${p.shopName}` : `${p.brand} · at ${p.shopName}`}</span>
        </>
      )}
      trailing={<ExternalLink size={18} color={nl.soft} aria-hidden="true" style={{ flexShrink: 0 }} />} />
  );
}

export default function ShopScreen({ supplies, hobbies, onBack, onOpen }) {
  const picks = (supplies && supplies.picks) || [];
  const shops = (supplies && supplies.shops) || [];

  const myTypes = useMemo(() => new Set((hobbies || []).filter((h) => h && !h.hidden && h.type).map((h) => h.type)), [hobbies]);
  // Gear for the hobbies turned on, a couple per topic so one hobby
  // doesn't crowd out the rest.
  const forYou = useMemo(() => {
    if (!myTypes.size) return [];
    const mine = picks.filter((p) => (p.hobbies || []).some((t) => myTypes.has(t)));
    const out = [];
    for (let round = 0; round < 5 && out.length < FOR_YOU_MAX; round++) {
      for (const g of PICK_GROUPS) {
        const next = mine.filter((p) => p.group === g.id)[round];
        if (next && out.length < FOR_YOU_MAX) out.push(next);
      }
    }
    return out;
  }, [picks, myTypes]);

  const groups = useMemo(() => PICK_GROUPS.map((g) => ({ ...g, picks: picks.filter((p) => p.group === g.id) })).filter((g) => g.picks.length), [picks]);
  const firstMine = groups.find((g) => g.picks.some((p) => (p.hobbies || []).some((t) => myTypes.has(t))));
  const [sel, setSel] = useState(null);
  const open = groups.find((g) => g.id === sel) || firstMine || groups[0];

  const shopGroups = SHOP_GROUPS.map((g) => ({ ...g, shops: shops.filter((s) => s.group === g.id) })).filter((g) => g.shops.length);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 2, marginLeft: -10 }}>
        <button type="button" onClick={onBack} aria-label="Back to More" style={{ width: 44, height: 44, border: "none", background: "none", color: nl.ink, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <ChevronLeft size={24} strokeWidth={2} />
        </button>
        <h1 style={{ margin: 0, fontFamily: font.display, fontWeight: 400, fontSize: type.title, lineHeight: 1.1 }}>Supplies</h1>
      </div>
      <p style={{ margin: "0 4px", fontSize: 14, color: nl.ink, lineHeight: 1.45 }}>Gear that lasts, picked from what experienced homesteaders actually use.</p>
      <p style={{ margin: "-4px 4px 0", fontSize: type.small, color: nl.soft, lineHeight: 1.45 }}>{SHOP_DISCLOSURE}</p>

      {forYou.length > 0 && (
        <Card>
          <CardHeader title="Picked for you" right="For your hobbies" />
          {forYou.map((p, i) => <PickRow key={p.id} p={p} first={i === 0} onOpen={onOpen} />)}
        </Card>
      )}

      {open && (
        <section aria-labelledby="supplies-browse" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 id="supplies-browse" style={{ margin: "6px 4px 0", fontFamily: font.display, fontWeight: 400, fontSize: type.section }}>Browse</h2>
          <div role="group" aria-label="Topics" style={{ display: "flex", gap: 8, overflowX: "auto", margin: 0, padding: "0 0 2px", scrollbarWidth: "none" }}>
            {groups.map((g) => (
              <Chip key={g.id} selected={g.id === open.id} onClick={() => setSel(g.id)}>{g.title}</Chip>
            ))}
          </div>
          <Card>
            <CardHeader title={open.title} />
            {open.picks.map((p, i) => <PickRow key={p.id} p={p} first={i === 0} onOpen={onOpen} />)}
          </Card>
        </section>
      )}

      {shopGroups.length > 0 && (
        <Card>
          <CardHeader title="Shop by store" />
          {shopGroups.flatMap((g) => g.shops).map((s, i) => (
            <Row key={s.id} first={i === 0} title={s.name} sub={s.blurb} onClick={() => onOpen(s.url)}
              ariaLabel={`${s.name}: ${s.blurb}. Opens in your browser.`}
              trailing={<ExternalLink size={18} color={nl.soft} aria-hidden="true" style={{ flexShrink: 0 }} />} />
          ))}
        </Card>
      )}
    </div>
  );
}
