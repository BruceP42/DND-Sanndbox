/**
 * norm/verify-template.js
 * Version V1.0
 * Provides a standardized wrapper to generate runVerifier(ctx) 
 * from a domain-specific rules() function.
 */
import { printSummary } from "./helpers/summary.js";
export function createVerifier(rules) {
    /**
     * runVerifier(ctx)
     * @param {Object} ctx - Context object containing:
     *    data: array of records
     *    domain: string domain name
     *    reporter: object with info(), error(), warn()
     */
    return function runVerifier(ctx) {
        const { data, domain, reporter } = ctx;

        if (!Array.isArray(data)) {
            throw new Error(`[${domain}] ctx.data must be an array`);
        }
        if (!reporter || typeof reporter.info !== "function") {
            throw new Error(`[${domain}] ctx.reporter must provide info(), error(), warn()`);
        }

        // Standard header
        reporter.info(`Verifying ${data.length} records for domain "${domain}"`);

        // Standardized counts
        const counts = {
            total: data.length,
            errors: 0,
            warnings: 0,
            fixed: 0
        };

        // Iterate records
        for (const record of data) {
            try {
                rules(record, ctx, counts);
            } catch (err) {
                reporter.error(`[${domain}] Record "${record.name ?? 'UNKNOWN'}": Exception - ${err.message}`);
                counts.errors++;
            }
        }

        // Standard summary
        printSummary(domain, counts);

        return counts;
    };
}