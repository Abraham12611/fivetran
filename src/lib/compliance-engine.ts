import type { ComplianceRule, Violation, ComplianceResult } from "@/types";

/**
 * Scans a transcript segment against active compliance rules.
 * Used both client-side (real-time) and server-side (batch).
 */
export function scanSegment(
  text: string,
  rules: ComplianceRule[],
  speakerId?: string,
  startTime?: number,
  endTime?: number
): ComplianceResult {
  const violations: Violation[] = [];
  const entities: ComplianceResult["entities"] = [];
  // Normalize whitespace: collapse multiple spaces, trim
  const normalizedText = text.replace(/\s+/g, " ").trim();
  const lowerText = normalizedText.toLowerCase();

  for (const rule of rules) {
    if (rule.status !== "active") continue;

    let matched = false;

    // Keyword matching
    for (const keyword of rule.keywords) {
      if (lowerText.includes(keyword.toLowerCase())) {
        violations.push({
          rule_id: rule.id,
          rule_code: rule.code,
          rule_name: rule.name,
          severity: rule.severity,
          risk_score: rule.risk_score,
          matched_keyword: keyword,
          context: text,
          speaker_id: speakerId,
          start_time: startTime,
          end_time: endTime,
        });
        matched = true;
        break; // One match per rule per segment
      }
    }

    // Regex pattern matching (only if no keyword match)
    if (!matched && rule.regex_patterns) {
      for (const pattern of rule.regex_patterns) {
        try {
          const regex = new RegExp(pattern, "gi");
          const match = regex.exec(text);
          if (match) {
            violations.push({
              rule_id: rule.id,
              rule_code: rule.code,
              rule_name: rule.name,
              severity: rule.severity,
              risk_score: rule.risk_score,
              matched_keyword: match[0],
              context: text,
              speaker_id: speakerId,
              start_time: startTime,
              end_time: endTime,
            });
            break;
          }
        } catch {
          // Skip invalid regex patterns
        }
      }
    }
  }

  // Client-side entity detection (regex-based) — use normalized text
  const creditCardMatch = normalizedText.match(/\b(?:\d[ -]*?){13,19}\b/);
  if (creditCardMatch) {
    entities.push({
      entity_type: "credit_card",
      category: "pci",
      value: creditCardMatch[0],
      redacted: false,
      start_time: startTime ?? null,
      end_time: endTime ?? null,
    });
  }

  const ssnMatch = normalizedText.match(/\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/);
  if (ssnMatch) {
    entities.push({
      entity_type: "ssn",
      category: "pii",
      value: ssnMatch[0],
      redacted: false,
      start_time: startTime ?? null,
      end_time: endTime ?? null,
    });
  }

  return { violations, entities };
}

/**
 * Collects all keywords from active rules for Scribe V2 keyterm prompting.
 */
export function collectKeyterms(rules: ComplianceRule[]): string[] {
  const allKeyterms = rules
    .filter((r) => r.status === "active")
    .flatMap((r) => r.keywords);
  return [...new Set(allKeyterms)].slice(0, 100);
}
