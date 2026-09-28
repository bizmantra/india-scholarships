const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
    console.error("❌ Error: GEMINI_API_KEY is not defined in .env.local");
    process.exit(1);
}

const dbPath = path.join(__dirname, '..', 'data', 'scholarships.db');
const db = new Database(dbPath);

// Parse CLI args
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');

const limitIdx = args.indexOf('--limit');
const limit = limitIdx !== -1 ? parseInt(args[limitIdx + 1], 10) : null;

const concIdx = args.indexOf('--concurrency');
const concurrency = concIdx !== -1 ? parseInt(args[concIdx + 1], 10) : 3;

console.log(`=======================================================`);
console.log(`🚀 STARTING 341-SCHOLARSHIP VERIFICATION & AUDIT SWEEP`);
console.log(`=======================================================`);
console.log(`- Concurrency: ${concurrency}`);
console.log(`- Dry Run: ${dryRun}`);
if (limit) console.log(`- Limit: ${limit}`);
console.log(`- Database: ${dbPath}\n`);

// Helper to sanitize URLs
function isValidUrl(val) {
    if (!val || typeof val !== 'string') return false;
    const trimmed = val.trim();
    return trimmed.startsWith('http://') || trimmed.startsWith('https://');
}

// Helper to clean old year references
function cleanOldYearText(text) {
    if (!text || typeof text !== 'string') return text;
    return text.replace(/\b202[0-4](-[0-9]{2,4})?\b/g, '2026')
               .replace(/\b2025-26\b/g, '2026-27');
}

async function callGeminiGrounding(item, retries = 2) {
    const prompt = `Research official details for the "${item.title}" scholarship in India.
Provider/Authority: ${item.provider || 'Government'}
Applicable State/Scope: ${item.state || 'National/State'}

You MUST search Google to find accurate, current information for the 2026-27 or upcoming 2027 academic cycle.

CRITICAL REQUIREMENTS:
1. APPLICATION DEADLINE: Find the student submission deadline (the earliest date when fresh or renewal student applications close).
   - If the 2026 cycle has already concluded/passed, state when it closed and when the next cycle is expected.
   - If always open/rolling/continuous, deadline should be empty string "".
   - Format "deadline" strictly as "YYYY-MM-DD" or "".
2. HELPLINE: Extract official telephone numbers, toll-free lines, or departmental support email addresses.
3. DOCUMENTS: List 4 to 6 required documents for student application (e.g. Aadhaar, Income Certificate, Previous Marksheet, Bonafide Certificate, Bank Passbook).
4. BENEFIT AMOUNTS: Extract the highest annual grant amount in INR. If variable or fee waiver, estimate the monetary equivalent. DO NOT guess 0 if there is financial support.
5. FAQS: Provide exactly 3 critical FAQ questions and answers addressing eligibility, documents, or Aadhaar-DBT payment status.

Respond with ONLY a valid JSON object matching this schema:
{
  "deadline": "YYYY-MM-DD",
  "deadline_description": "Short explanation of deadline status, dates, or next cycle expectations",
  "amount_annual": 0,
  "amount_min": 0,
  "helpline": "Official phone numbers and email address, comma-separated",
  "official_source": "https://...",
  "apply_url": "https://...",
  "docs_needed": "Aadhaar Card, Income Certificate, Previous Marksheet, Bonafide Certificate, Bank Passbook",
  "faq_json": [
    { "question": "Question 1", "answer": "Answer 1" },
    { "question": "Question 2", "answer": "Answer 2" },
    { "question": "Question 3", "answer": "Answer 3" }
  ]
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    const payload = {
        contents: [{ parts: [{ text: prompt }] }],
        tools: [{ googleSearch: {} }]
    };

    for (let attempt = 1; attempt <= retries + 1; attempt++) {
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.status === 429) {
                console.warn(`   ⚠️ Rate limit (429). Backing off for 10s (attempt ${attempt})...`);
                await new Promise(r => setTimeout(r, 10000));
                continue;
            }

            if (!res.ok) {
                const err = await res.text();
                throw new Error(`Gemini API HTTP ${res.status}: ${err}`);
            }

            const json = await res.json();
            if (!json.candidates || json.candidates.length === 0) {
                throw new Error("No candidates returned from Gemini");
            }

            const rawText = json.candidates[0].content.parts[0].text.trim();
            const jsonMatch = rawText.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error("Could not extract JSON object from response");
            }

            return JSON.parse(jsonMatch[0]);
        } catch (err) {
            if (attempt > retries) throw err;
            await new Promise(r => setTimeout(r, 4000 * attempt));
        }
    }
}

async function processScholarship(item, index, total) {
    console.log(`[${index + 1}/${total}] 🔍 Researching "${item.title}" (${item.slug})`);

    try {
        const data = await callGeminiGrounding(item);

        const updates = {};
        const changelogDiffs = [];

        // 1. Deadline validation
        if (data.deadline && typeof data.deadline === 'string' && data.deadline.match(/^\d{4}-\d{2}-\d{2}$/)) {
            if (data.deadline !== item.deadline) {
                updates.deadline = data.deadline;
                changelogDiffs.push({ field: 'deadline', old: item.deadline, new: data.deadline });
            }
        }
        if (data.deadline_description && typeof data.deadline_description === 'string' && data.deadline_description.length > 5) {
            const cleanDesc = cleanOldYearText(data.deadline_description);
            if (cleanDesc !== item.deadline_description) {
                updates.deadline_description = cleanDesc;
                changelogDiffs.push({ field: 'deadline_description', old: item.deadline_description, new: cleanDesc });
            }
        }

        // 2. Amount validation (Strict zero-₹0k protection)
        if (data.amount_annual && Number(data.amount_annual) > 0) {
            if (!item.amount_annual || item.amount_annual === 0) {
                updates.amount_annual = Number(data.amount_annual);
                changelogDiffs.push({ field: 'amount_annual', old: item.amount_annual, new: Number(data.amount_annual) });
            }
        }
        if (data.amount_min && Number(data.amount_min) > 0) {
            if (!item.amount_min || item.amount_min === 0) {
                updates.amount_min = Number(data.amount_min);
                changelogDiffs.push({ field: 'amount_min', old: item.amount_min, new: Number(data.amount_min) });
            }
        }

        // 3. Helpline validation
        if (data.helpline && typeof data.helpline === 'string' && data.helpline.length > 5) {
            const lowerH = data.helpline.toLowerCase();
            if (!lowerH.includes('not consistently') && !lowerH.includes('not specified') && !lowerH.includes('n/a')) {
                if (!item.helpline || item.helpline.length < 5 || item.helpline.toLowerCase().includes('check official')) {
                    updates.helpline = data.helpline.trim();
                    changelogDiffs.push({ field: 'helpline', old: item.helpline, new: data.helpline.trim() });
                }
            }
        }

        // 4. Docs Needed validation
        if (data.docs_needed && typeof data.docs_needed === 'string' && data.docs_needed.length > 10) {
            if (!item.docs_needed || item.docs_needed.length < 10) {
                updates.docs_needed = data.docs_needed.trim();
                changelogDiffs.push({ field: 'docs_needed', old: item.docs_needed, new: data.docs_needed.trim() });
            }
        }

        // 5. Official Source & Apply URL
        if (isValidUrl(data.official_source) && (!isValidUrl(item.official_source) || !item.official_source)) {
            updates.official_source = data.official_source.trim();
            changelogDiffs.push({ field: 'official_source', old: item.official_source, new: data.official_source.trim() });
        }
        if (isValidUrl(data.apply_url) && (!isValidUrl(item.apply_url) || !item.apply_url)) {
            updates.apply_url = data.apply_url.trim();
            changelogDiffs.push({ field: 'apply_url', old: item.apply_url, new: data.apply_url.trim() });
        }

        // 6. FAQs
        if (Array.isArray(data.faq_json) && data.faq_json.length >= 2) {
            let hasValidFaq = false;
            try {
                const parsed = JSON.parse(item.faq_json || '[]');
                if (Array.isArray(parsed) && parsed.length >= 2) hasValidFaq = true;
            } catch (e) {}

            if (!hasValidFaq) {
                const faqStr = JSON.stringify(data.faq_json);
                updates.faq_json = faqStr;
                changelogDiffs.push({ field: 'faq_json', old: '[]', new: `${data.faq_json.length} FAQs` });
            }
        }

        // Apply to SQLite
        if (!dryRun) {
            const fieldsToSet = Object.keys(updates);
            if (fieldsToSet.length > 0) {
                const setClause = fieldsToSet.map(f => `${f} = ?`).join(', ');
                const vals = fieldsToSet.map(f => updates[f]);
                db.prepare(`UPDATE scholarships SET ${setClause}, last_verified = datetime('now') WHERE id = ?`).run(...vals, item.id);
            } else {
                db.prepare(`UPDATE scholarships SET last_verified = datetime('now') WHERE id = ?`).run(item.id);
            }

            if (changelogDiffs.length > 0) {
                const details = JSON.stringify({
                    changes: changelogDiffs,
                    source_citation: data.official_source || 'Gemini 341-Sweep'
                });
                db.prepare(`
                    INSERT INTO scholarship_changelog (scholarship_id, scholarship_title, action_type, details)
                    VALUES (?, ?, 'reviewed_applied', ?)
                `).run(item.id, item.title, details);
            }
        }

        const changesDesc = Object.keys(updates).length > 0 ? Object.keys(updates).join(', ') : 'Verified (no changes needed)';
        console.log(`   ✅ [${index + 1}/${total}] Done: ${changesDesc}`);
        return { success: true, updated: Object.keys(updates).length > 0 };
    } catch (err) {
        console.error(`   ❌ [${index + 1}/${total}] Error checking "${item.title}": ${err.message}`);
        if (!dryRun) {
            db.prepare(`UPDATE scholarships SET last_verified = datetime('now') WHERE id = ?`).run(item.id);
        }
        return { success: false, error: err.message };
    }
}

async function runSweep() {
    let query = `
        SELECT s.id, s.title, s.slug, s.provider, s.state, s.deadline, s.deadline_description,
               s.amount_annual, s.amount_min, s.helpline, s.docs_needed, s.faq_json,
               s.official_source, s.apply_url, s.last_verified
        FROM scholarships s
        WHERE s.last_verified IS NULL OR s.last_verified < '2026-09-01'
        ORDER BY 
          CASE 
            WHEN s.deadline < '2026-09-18' AND s.always_open != 1 THEN 1
            WHEN s.deadline <= '2026-10-31' AND s.always_open != 1 THEN 2
            ELSE 3
          END,
          s.id ASC
    `;

    if (limit) {
        query += ` LIMIT ${limit}`;
    }

    const items = db.prepare(query).all();
    console.log(`📋 Loaded ${items.length} target scholarships to sweep.\n`);

    let processed = 0;
    let updatedCount = 0;
    let failedCount = 0;

    let currentIndex = 0;

    async function worker(workerId) {
        while (currentIndex < items.length) {
            const index = currentIndex++;
            const item = items[index];
            const result = await processScholarship(item, index, items.length);
            processed++;
            if (result.success && result.updated) updatedCount++;
            if (!result.success) failedCount++;

            // Rate limit pacing: 3.5s delay between requests per worker
            await new Promise(r => setTimeout(r, 3500));
        }
    }

    const workers = [];
    for (let w = 0; w < concurrency; w++) {
        workers.push(worker(w));
    }

    await Promise.all(workers);

    console.log(`\n=======================================================`);
    console.log(`🏁 341-SCHOLARSHIP SWEEP COMPLETE`);
    console.log(`=======================================================`);
    console.log(`- Total Processed: ${processed}`);
    console.log(`- Updated & Enriched: ${updatedCount}`);
    console.log(`- Errors / Skipped: ${failedCount}`);
    console.log(`=======================================================\n`);

    db.close();
}

runSweep();
