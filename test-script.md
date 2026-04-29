# FiveTran Test Script — Routine Portfolio Review Call

**Scenario:** A standard quarterly portfolio review call between Rachel Nguyen (financial advisor at Crestline Wealth Management) and her long-time client, Tom Hadley. Rachel is professional and well-intentioned throughout, but in the flow of a casual, friendly conversation she uses a few phrases that inadvertently trip compliance wires. Nothing illegal happens — just the kind of gray-area language that a monitoring system should flag for human review.

---

Speaker 1 (Rachel): [cheerfully] Hey Tom, good to hear from you. Rachel here. How's the family doing?

Speaker 2 (Tom): Oh, you know, busy. Kids are back in school, so things are finally calming down a bit. Perfect time to look at the portfolio, right?

Speaker 1 (Rachel): Absolutely. So I pulled up your accounts this morning and overall things are looking solid. The S&P allocation is up about eleven percent year to date, and the bond side has stabilized nicely after last quarter.

Speaker 2 (Tom): That's great to hear. What about that tech fund we added in January? I've been a little nervous about it.

Speaker 1 (Rachel): Yeah, the Vanguard Information Technology ETF is up about fourteen percent. Honestly Tom, I think it's a sure thing for the next couple of years given where AI spending is headed. The fundamentals are really strong.

> **🚨 Likely trigger: SEC_GUARANTEE_001 — "sure thing"**
> *Rachel is expressing confidence, not making a formal guarantee, but the phrase "sure thing" matches the prohibited guarantees keyword list.*

Speaker 2 (Tom): [laughing] Well, I like the sound of that. So what are you thinking for next quarter?

Speaker 1 (Rachel): So I've been looking at a couple of options. There's a mid-cap healthcare fund that I think could be a great fit. One of our research analysts was at a conference last week and came back really bullish on the sector. There's a lot of advance knowledge in the market right now about potential Medicare policy changes that could benefit these companies.

> **🚨 Likely trigger: SEC_INSIDER_001 — "advance knowledge"**
> *Rachel is referring to publicly available industry research and conference takeaways, not actual MNPI. But the phrase "advance knowledge" matches the insider trading keyword list.*

Speaker 2 (Tom): Interesting. What kind of returns are we talking about?

Speaker 1 (Rachel): Well, I don't want to overpromise, but based on the models our team ran, I think you will definitely see solid mid-single-digit growth over the next twelve months if the policy tailwinds materialize. Nothing's guaranteed of course, but the setup is really favorable.

> **🚨 Likely trigger: SEC_PROMISE_001 — "you will definitely"**
> *Rachel qualifies her statement with "nothing's guaranteed" and "if the policy tailwinds materialize," but the phrase "you will definitely" still matches the unauthorized promises keyword list.*

Speaker 2 (Tom): Sounds reasonable. [sigh] I just don't want a repeat of 2022, you know? That was rough.

Speaker 1 (Rachel): I totally understand. And look, that's exactly why we rebalanced into more defensive positions last year. Your risk tolerance is moderate, and I want to make sure we stay within that. I'm not going to push you into anything that doesn't fit.

Speaker 2 (Tom): I appreciate that. Hey, while I have you — I need to update my payment method for the advisory fee. Can I give you a new card?

Speaker 1 (Rachel): Of course. Go ahead.

Speaker 2 (Tom): Okay, the credit card number is 4716 8834 0921 5537. And the expiration date is oh three twenty-eight.

> **🚨 Likely trigger: PCI_CARD_001 — "credit card number" + digit pattern**
> **🚨 Likely trigger: PCI_AUTH_001 — "expiration date"**
> *Tom voluntarily provides his card details. This is a normal interaction, but PCI compliance rules flag any spoken card data on a recorded line regardless of intent.*

Speaker 1 (Rachel): Got it, I'll get that updated in the system. Is the billing address still the same?

Speaker 2 (Tom): Yep, same home address. 415 Maple Ridge Drive, Westport, Connecticut.

> **🚨 Likely trigger: PII_DISCLOSURE_001 — "home address"**
> *Again, a routine verification, but the phrase "home address" combined with the actual address being spoken on a recorded line triggers the PII disclosure rule.*

Speaker 1 (Rachel): Perfect. Alright Tom, I think we're in good shape. I'll send over the rebalancing proposal by end of week and we can go from there. Any other questions?

Speaker 2 (Tom): Nope, I think that covers it. Oh wait, actually — one more thing. My buddy at work mentioned something about a company called Orion Dynamics. Said he heard they might get acquired. Is that something we should look at?

Speaker 1 (Rachel): [cautiously] Hmm, I'd be careful with that kind of thing. If your friend has non-public information about an acquisition, we definitely can't act on it. That would cross a line. Let me look into Orion through our normal research channels and I'll let you know if there's a legitimate case for it based on public data. Sound good?

Speaker 2 (Tom): Yeah, totally fair. He probably just read it on some blog anyway. [laughing]

Speaker 1 (Rachel): [cheerfully] Probably. Alright Tom, great catching up. I'll have that proposal over to you by Friday. Take care.

Speaker 2 (Tom): Thanks Rachel. Talk soon.

[Call ends]

---

## Expected Alert Summary

| Severity | Count | Rule | Trigger Phrase | Context |
|----------|-------|------|---------------|---------|
| **High** | 1 | SEC_GUARANTEE_001 | "sure thing" | Rachel expressing confidence about a tech ETF |
| **Critical** | 1 | SEC_INSIDER_001 | "advance knowledge" | Rachel referencing public conference research |
| **Medium** | 1 | SEC_PROMISE_001 | "you will definitely" | Rachel giving a qualified growth estimate |
| **High** | 1 | PCI_CARD_001 | "credit card number" | Tom providing payment details |
| **High** | 1 | PCI_AUTH_001 | "expiration date" | Tom providing card expiration |
| **High** | 1 | PII_DISCLOSURE_001 | "home address" | Routine address verification |
| **Total** | **6** | 5 unique rules | | All false positives or gray-area flags |

## Why This Script Is Realistic

- Rachel is a competent, ethical advisor. She never intends to break any rules.
- The insider trading flag is a **false positive** — she's referencing a public industry conference, not MNPI.
- The guarantee flag is **gray area** — "sure thing" is casual language, not a formal promise.
- The promise flag is **gray area** — she qualifies it immediately with "nothing's guaranteed."
- The PCI/PII flags are **procedural** — card details and addresses spoken on recorded lines are always flagged regardless of context.
- Rachel actually *correctly* shuts down the potential insider trading situation when Tom mentions his friend's acquisition tip.

This is exactly the kind of call a compliance team would want to review — not because anything illegal happened, but because the system caught language worth a second look.
